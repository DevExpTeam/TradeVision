from src.version.v3.config import ConfigV3
from src.version.v3.preprocessor import PreprocessorV3
from src.jobs.trainer import main

# python -m src.version.v3.train --is_test --post_train
# python -m src.version.v3.train --post_train
if __name__ == "__main__":
    main(
        config_class=ConfigV3,
        preprocessor_class=PreprocessorV3,
    )
