import unittest
from plan_release_scope import scopes, route_scopes, ALL
class ScopeTests(unittest.TestCase):
    def test_church(self): self.assertEqual(scopes("static/js/church-water-r225.js"),{"church"})
    def test_emmaus(self): self.assertEqual(scopes("static/emmaus/r195-mother-art.js"),{"emmaus"})
    def test_one(self): self.assertEqual(scopes("static/one/scripture-text/40.json"),{"one","emmaus"})
    def test_shared(self): self.assertEqual(scopes("static/css/westside-design-os.css"),ALL)
    def test_unknown(self): self.assertEqual(scopes("static/new-feature/index.html"),ALL)
    def test_independent_map_audit(self): self.assertEqual(scopes(".github/workflows/one-matthew16-live-maps.yml"),set())
    def test_docs(self): self.assertEqual(scopes("docs/design/editorial.md"),set())
    def test_published_route(self): self.assertEqual(route_scopes("/church/visit/"),{"church"})
    def test_home(self): self.assertEqual(route_scopes("/"),ALL)
if __name__=="__main__": unittest.main()
