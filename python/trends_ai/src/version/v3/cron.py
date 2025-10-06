from src.version.v3.config import ConfigV3
from src.version.v3.preprocessor import PreprocessorV3
from src.model import XgboostClassifier
from src.jobs.cron import main


# python -m src.version.v3.cron --test_run
if __name__ == "__main__":
    main(config_class=ConfigV3, preprocessor_class=PreprocessorV3, model_class=XgboostClassifier)
