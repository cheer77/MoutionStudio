from pathlib import Path
import shutil,json
base=Path('library/animations')
shutil.copyfile('node_modules/gsap/dist/gsap.min.js',base/'shared/gsap.min.js')
for entry in json.loads((base/'catalog.json').read_text()):
    dest=base/entry['id']
    shutil.copytree(base/'shared',dest/'shared',dirs_exist_ok=True)
    file=dest/'index.html'
    file.write_text(file.read_text().replace('../shared/','shared/'))
