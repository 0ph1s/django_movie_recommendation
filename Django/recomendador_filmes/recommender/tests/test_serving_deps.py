"""O Vercel não instala pandas nem scikit-learn: o site precisa subir e recomendar sem eles."""
import subprocess
import sys
import tempfile
from pathlib import Path

import joblib
from django.conf import settings
from django.test import SimpleTestCase

from recommender.config import RecommenderConfig
from recommender.engine import build_index

from .test_engine import catalog_frame

SCRIPT = """
import sys
sys.modules['pandas'] = sys.modules['sklearn'] = None  # importar qualquer um agora falha
import django, joblib
django.setup()
import recomendador_filmes.urls
from recommender.engine import HybridParams, recommend_for_profile
from recommender.profile import Signal
indice = joblib.load(sys.argv[1])
resultados, _ = recommend_for_profile(indice, [Signal(int(indice.ids[0]), 1.0)], HybridParams.from_config())
assert resultados
"""


class ServingDependenciesTest(SimpleTestCase):
    def test_site_sobe_e_recomenda_sem_as_dependencias_de_construcao(self):
        with tempfile.TemporaryDirectory() as pasta:
            caminho = Path(pasta) / 'indice.joblib'
            joblib.dump(build_index(catalog_frame(), RecommenderConfig()), caminho)
            processo = subprocess.run(
                [sys.executable, '-c', SCRIPT, str(caminho)],
                cwd=settings.BASE_DIR, capture_output=True, text=True, timeout=300,
            )
        self.assertEqual(processo.returncode, 0, processo.stderr)
