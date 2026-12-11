# Makes one small page per post, so each post has a clean address:
#   posts.js         -> posts/<id>.html    (sabrina081476.blog/posts/<id>)
#   archive-posts.js -> archive/<id>.html  (sabrina081476.blog/archive/<id>)
# Every page is a copy of _post-template.html; it reads the id from the address.
# Run after adding, renaming or removing a post:  python3 make_pages.py
import os
import re

TEMPLATE = open("_post-template.html", encoding="utf-8").read()


def post_ids(js_file):
    # each post starts with "  {" then "    id: ..." at the top level of the list
    return re.findall(r'^  \{\n    id: "([^"]+)"', open(js_file, encoding="utf-8").read(), re.M)


for js_file, folder in [("posts.js", "posts"), ("archive-posts.js", "archive")]:
    ids = post_ids(js_file)
    wanted = {f"{i}.html" for i in ids}
    for name in os.listdir(folder):
        if name.endswith(".html") and name != "index.html" and name not in wanted:
            os.remove(os.path.join(folder, name))
            print("removed", f"{folder}/{name}")
    for name in sorted(wanted):
        with open(os.path.join(folder, name), "w", encoding="utf-8") as f:
            f.write(TEMPLATE)
    print(f"{folder}: {len(ids)} pages")
