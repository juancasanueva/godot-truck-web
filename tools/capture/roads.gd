extends SceneTree
## Writes src/data/hauls.json from the game's own road code. Copy this file to the game's tools/ folder, then:
##   HOME=<scratch> godot --headless --path <game> -s tools/roads.gd -- <site>/src/data/hauls.json
## Everything is measured from where the truck starts to where the haul is delivered.

const EVERY := 2.0
## What the site calls the dangers that the game puts a sign up for.
const KINDS := {"jump": "gap", "sag": "sag", "logs": "logs", "ice": "ice", "mud": "mud", "wind": "wind"}


func _initialize() -> void:
	print("user data: ", OS.get_user_data_dir())
	# main.gd leans on the whole game, so it is loaded here and not named as a type.
	var grades: Array = load("res://haul/main.gd").get_script_constant_map().GRADES
	var lines := PackedStringArray()
	for i in Hauls.ALL.size():
		lines.append("  " + JSON.stringify(_haul(i, grades), "", false))
	var file := FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.WRITE)
	file.store_string("[\n" + ",\n".join(lines) + "\n]\n")
	file.close()
	quit()


func _haul(i: int, grades: Array) -> Dictionary:
	var haul: Dictionary = Hauls.ALL[i]
	var road := RouteProfile.of(haul)
	var from: float = Haul.START_X
	var to := road.length - 24.0
	var base := road.height(from)
	var profile := []
	var climb := 0.0
	var last := base
	var steps := ceili((to - from) / EVERY)
	for k in steps + 1:
		var x := minf(from + k * EVERY, to)
		var y := road.height(x)
		climb += maxf(y - last, 0.0)
		last = y
		profile.append([snappedf(x - from, 0.01), null if road.broken(x) else snappedf(y - base, 0.01)])
	var region := i / Hauls.PER_REGION
	return {"id": i, "name": haul.name, "place": haul.place, "region": region, "regionName": Hauls.REGIONS[region],
		"grade": grades[region], "load": haul.get("load", "dairy"), "look": haul.look, "hour": haul.hour,
		"rain": haul.get("rain", 0.0), "snowfall": haul.get("snowfall", 0.0), "par": haul.par,
		"length": roundi(to - from), "climb": roundi(climb), "profile": profile, "hazards": _hazards(haul, road, from, to)}


## Exactly the dangers with a sign, in the order they come. A broken bridge is its hole, the rest is the whole stretch.
func _hazards(haul: Dictionary, road: RouteProfile, from: float, to: float) -> Array:
	var found := []
	for danger in road.dangers:
		var a: float = danger.at
		var b := a
		if danger.kind == "jump":
			for hole in road.holes:
				if is_equal_approx(hole.x, a):
					b = hole.y
		else:
			var x := 0.0
			for s: Dictionary in haul.sections:
				if is_equal_approx(x, a):
					b = x + s.len
				x += s.len
		assert(b > a)
		found.append({"kind": KINDS[danger.kind], "from": snappedf(clampf(a, from, to) - from, 0.01), "to": snappedf(clampf(b, from, to) - from, 0.01)})
	found.sort_custom(func(p: Dictionary, q: Dictionary) -> bool: return p.from < q.from)
	return found
