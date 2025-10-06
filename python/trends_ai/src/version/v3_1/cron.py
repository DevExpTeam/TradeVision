from src.version.v3_1.config import ConfigV3_1
from src.version.v3_1.preprocessor import PreprocessorV3_1
from src.model import XgboostClassifier
from src.jobs.cron import main


# python -m src.version.v3_1.cron --test_run
if __name__ == "__main__":
    main(config_class=ConfigV3_1, preprocessor_class=PreprocessorV3_1, model_class=XgboostClassifier)
