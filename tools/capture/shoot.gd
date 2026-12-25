extends SceneTree
## Drives the real hauls and takes pictures without any HUD or warning signs. Copy this file to the game's tools/ folder, then:
##   HOME=<scratch> godot --path <game> --resolution 320x180 --fixed-fps 60 -s tools/shoot.gd -- <out> <W>x<H> <shots.json> [run ...]
## HOME keeps the player's saves out of it, and the fixed rate makes every run come out the same.
## The json is an object of runs. A run is
##   {"haul": 0, "from": 120, "pace": 12, "lean": 1, "until": 200, ...} and any of
##   "shots": [{"x": from there on, "air": seconds off the ground, "load": metres the highest of it is above the truck, "hit": how hard it landed, "cams": {"name": [from x,y,z, to x,y,z, fov]}}]  stills, with time standing still
##   "strip": {"every": frames, "from": x, "cam": [...]}                         small pictures for scouting
##   "film": {"x": start, "seconds": 9, "cam": [...], "soft": 0.3}                 every second frame, for ffmpeg
## Cameras are given in metres from the truck: along the road, up, and towards the near side.

const SETTLE := 48

var _stage := SubViewport.new()
var _haul: Haul
var _out := ""
var _high := 0.0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	print("user data: ", OS.get_user_data_dir())
	var args := OS.get_cmdline_user_args()
	_out = args[0]
	var size := args[1].split("x")
	_stage.size = Vector2i(int(size[0]), int(size[1]))
	_stage.use_taa = true
	_stage.mesh_lod_threshold = 0.5
	_stage.anisotropic_filtering_level = Viewport.ANISOTROPY_16X
	# A SubViewport has no room for the shadows of headlights unless it is told to.
	_stage.positional_shadow_atlas_size = 4096
	_stage.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(_stage)
	var runs: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[2]))
	for name: String in runs:
		if args.size() == 3 or name in args.slice(3):
			await _play(name, runs[name])
	quit()


func _play(name: String, run: Dictionary) -> void:
	if _haul == null or _haul.index != int(run.haul):
		if _haul:
			_haul.queue_free()
			await process_frame
		_haul = Haul.new()
		_stage.add_child(_haul)
		_haul.build(int(run.haul), 2)
	else:
		_haul.reset()
	_haul.eye.set_process(false)
	for node in _haul.world.get_children():
		if node.has_meta("danger"):
			node.hide()
	_move(run.get("from", Haul.START_X))
	for i in 60:
		await process_frame
	_haul.start()
	var frame := 0
	var shots: Array = run.get("shots", []).duplicate()
	var film: Dictionary = run.get("film", {})
	var shown := 0
	while frame < 60 * 150:
		var x := _haul.truck.global_position.x
		if not _haul.over:
			_drive(run, x)
		if run.has("strip") and x >= run.strip.get("from", 0.0):
			_aim(run.strip.cam, 0.0)
			if frame % int(run.strip.every) == 0:
				await _save("%s_%03d" % [name, shown])
				_tell(shown)
				shown += 1
		if film and x >= film.x:
			_aim(film.cam, film.get("soft", 0.3), shown == 0)
			if shown % 2 == 0:
				await _save("%s_%04d" % [name, shown / 2])
			shown += 1
			if shown % 20 == 0:
				_tell(shown)
			if shown >= film.seconds * 60.0:
				_tell(shown)
				break
		elif film:
			_aim(film.cam, 0.0)
		for shot: Dictionary in shots.duplicate():
			if x >= shot.x and _haul.truck.airborne >= shot.get("air", 0.0) and _haul.truck.hit >= shot.get("hit", 0.0) and _top() >= shot.get("load", 0.0):
				shots.erase(shot)
				_tell(shown)
				await _still(shot.cams)
		if not shots and not film and x >= run.get("until", INF) or (run.has("shots") and shots.is_empty()) or _haul._since >= Haul.OUTRO:
			break
		await process_frame
		frame += 1


## Time stands still while the picture settles. Physics must be paused too: steps of no length break it.
func _still(cams: Dictionary) -> void:
	paused = true
	Engine.time_scale = 0.0
	for name: String in cams:
		_aim(cams[name], 0.0)
		for i in SETTLE:
			await process_frame
		await _save(name)
	Engine.time_scale = 1.0
	paused = false


func _save(name: String) -> void:
	await RenderingServer.frame_post_draw
	var picture := _stage.get_texture().get_image()
	picture.convert(Image.FORMAT_RGB8)
	picture.save_png("%s/%s.png" % [_out, name])


## Follows the truck at once along the road, and more softly up and down, so that a flight is seen as one.
func _aim(cam: Array, soft: float, first := false) -> void:
	var at := _haul.truck.get_global_transform_interpolated().origin
	_high = at.y if soft == 0.0 or first else lerpf(_high, at.y, 1.0 - exp(-1.0 / 60.0 / soft))
	at.y = _high
	_haul.eye.fov = cam[6]
	var from := at + Vector3(cam[0], cam[1], cam[2])
	from.y = maxf(from.y, _haul.world.ground.height(from.x, from.z) + 0.35)
	_haul.eye.look_at_from_position(from, at + Vector3(cam[3], cam[4], cam[5]))


## Moves the truck and its load along the road before the start.
func _move(x: float) -> void:
	var road := _haul.world.road
	var truck := _haul.truck
	var was := truck.global_transform
	var to := Transform3D(Basis(Vector3.BACK, atan(road.slope(x))), Vector3(x, road.height(x) + 0.06, 0.0))
	truck.hold(to.origin)
	truck.global_transform = to
	for body: Node3D in [truck] + _haul.cargo.items:
		if body != truck:
			body.global_transform = to * was.affine_inverse() * body.global_transform
		body.reset_physics_interpolation()
	_haul._furthest = x


## One speed over the hills, no gas in the air, enough of a run-up for a broken bridge. "lean" says how well the
## truck is held in the air: 1 is perfect, 0 not at all, and less than that is asking for it.
func _drive(run: Dictionary, x: float) -> void:
	var truck := _haul.truck
	var road := _haul.world.road
	var pace: float = run.get("pace", 12.0)
	for change: Array in run.get("paces", []):
		if x >= change[0]:
			pace = change[1]
	for hole in road.holes:
		if x > hole.x - 34.0 and x < hole.x + 1.0:
			pace = maxf(pace, RouteProfile.leap(hole) + 0.4)
	var pedal := clampf((pace - truck.speed) * 0.6, -0.6, 1.0) if truck.airborne == 0.0 else 0.0
	_haul.steer(pedal, clampf(Pilot.lean(road, truck) * run.get("lean", 1.0) + run.get("nose", 0.0), -1.0, 1.0))


## How high the highest of the load is above the truck.
func _top() -> float:
	var home := _haul.truck.global_transform.affine_inverse()
	return _haul.cargo.items.reduce(func(top: float, body: Node3D) -> float: return maxf(top, (home * body.global_position).y), 0.0)


func _tell(number: int) -> void:
	var truck := _haul.truck
	var road := _haul.world.road
	print("#%d t%.2f x%.1f v%.1f over %.2f air %.2f hit %.1f tilt %.0f load %.2f aboard %d %s" % [number, _haul.time, truck.global_position.x, truck.speed,
		truck.global_position.y - road.height(truck.global_position.x), truck.airborne, truck.hit, rad_to_deg(truck.global_rotation.z), _top(), _haul.cargo.manifest.aboard(), _haul.why])
