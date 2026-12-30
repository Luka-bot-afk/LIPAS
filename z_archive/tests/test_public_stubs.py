"""Smoke tests for the public mirror stubs."""
import unittest


class PublicMirrorTests(unittest.TestCase):
    def test_architecture_description(self):
        from space_weather_model import describe_architecture

        arch = describe_architecture()
        self.assertIn("hazards", arch)
        self.assertFalse(arch["public"])

    def test_physics_stub(self):
        import lunar_physics

        with self.assertRaises(NotImplementedError):
            lunar_physics.physics_pack(0.0, 0.0, 12.0)


if __name__ == "__main__":
    unittest.main()
