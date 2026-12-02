# le critère lisiere-j, son dernier volet : Lisière lit-elle la mémoire publiée (Orvane.dispositions) ? hors du dépôt
extends SceneTree
func _init():
	var a := OS.get_cmdline_user_args()
	var inst: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(a[0]))
	var lignee := int(a[1])
	var zone := int(a[2])
	var V2 = load("res://scripts/orvane_v2.gd")
	var idx = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/index.json"))
	var m: Dictionary = V2.traduire(inst, idx if typeof(idx) == TYPE_DICTIONARY else {})
	var O = load("res://addons/orvane/orvane.gd").new()
	var habitat := ""
	for l in inst["lignees"]:
		if int(l["id"]) == lignee:
			for x in l.get("memoire", []):
				if int(x["zone"]) == zone:
					habitat = str(x["habitat"])
					print("publié : ", JSON.stringify(x))
	print("contrat ", inst["contrat"], " ; le monde annonce sa mémoire : ", m["index"]["monde"].has("memoire"), " ; habitat ", habitat)
	for h in m["lieux"]:
		for t in m["lieux"][h]["taxons"]:
			if str(t["id"]) == "v2-%d" % lignee:
				var d: Dictionary = O.dispositions(t, h)
				var pops := []
				for p in t.get("populations", []):
					if str(p.get("biome", "")) == h:
						pops.append("%s:%s" % [str(p.get("parcelle", p.get("zone", "?"))), str(O.dispositions_de(p).get("mefiance"))])
				print("lieu ", h, " : dispositions ", JSON.stringify(d), " ; populations ", pops, " ; neutres ? ", d == O.DISPOSITIONS_NEUTRES)
	O.free()
	quit()
