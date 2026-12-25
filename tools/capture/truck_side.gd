extends SceneTree
## The loaded truck alone, straight from the side, on a transparent background. Copy to the game's tools/ folder, then:
##   HOME=<scratch> godot --path <game> --resolution 320x180 --fixed-fps 60 -s tools/truck_side.gd -- <out.png> [width]

const SIZE := Vector2i(3840, 2160)
## Metres of the world from top to bottom of the picture.
const TALL := 4.6


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	print("user data: ", OS.get_user_data_dir())
	var args := OS.get_cmdline_user_args()
	var stage := SubViewport.new()
	stage.size = SIZE
	stage.transparent_bg = true
	stage.msaa_3d = Viewport.MSAA_8X
	stage.anisotropic_filtering_level = Viewport.ANISOTROPY_16X
	stage.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(stage)
	var haul := Haul.new()
	stage.add_child(haul)
	haul.build(0, 2)
	haul.eye.set_process(false)
	for i in 150:
		await process_frame
	# The springs and the load are at rest: only the truck and what it carries stay to be seen.
	for node in haul.get_children():
		if node is Node3D and node != haul.truck and node != haul.cargo and node != haul.eye:
			node.hide()
	_light(stage)
	var eye := Camera3D.new()
	eye.projection = Camera3D.PROJECTION_ORTHOGONAL
	eye.size = TALL
	eye.environment = _air(haul.world.env)
	stage.add_child(eye)
	eye.global_transform = haul.truck.global_transform.translated_local(Vector3(-0.2, 1.3, 20.0))
	eye.make_current()
	for i in 30:
		await process_frame
	await RenderingServer.frame_post_draw
	var picture := stage.get_texture().get_image()
	picture.convert(Image.FORMAT_RGBA8)
	picture = picture.get_region(picture.get_used_rect())
	var wide := int(args[1]) if args.size() > 1 else 1200
	picture.resize(wide, roundi(float(wide) * picture.get_height() / picture.get_width()), Image.INTERPOLATE_LANCZOS)
	_unmix(picture)
	picture.save_png(args[0])
	print("saved ", picture.get_size())
	quit()


## The colours of the game, but with soft light all around instead of its sky and fog.
func _air(game: Environment) -> Environment:
	var air: Environment = game.duplicate()
	air.background_mode = Environment.BG_COLOR
	air.background_color = Color(0, 0, 0, 0)
	air.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	air.ambient_light_color = Color(0.92, 0.95, 1.0)
	air.ambient_light_energy = 0.35
	air.fog_enabled = false
	air.volumetric_fog_enabled = false
	air.glow_enabled = false
	return air


func _light(stage: Node) -> void:
	for sun: Array in [[Vector3(-38, -28, 0), 1.7, true], [Vector3(-20, 40, 0), 0.35, false]]:
		var light := DirectionalLight3D.new()
		light.rotation_degrees = sun[0]
		light.light_energy = sun[1]
		light.shadow_enabled = sun[2]
		stage.add_child(light)


## Edges come out mixed with black, which would show as a dark halo.
func _unmix(picture: Image) -> void:
	for y in picture.get_height():
		for x in picture.get_width():
			var c := picture.get_pixel(x, y)
			if c.a > 0.0 and c.a < 1.0:
				picture.set_pixel(x, y, Color(minf(c.r / c.a, 1.0), minf(c.g / c.a, 1.0), minf(c.b / c.a, 1.0), c.a))
