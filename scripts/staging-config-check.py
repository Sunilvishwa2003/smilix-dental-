# Legacy command delegates to the CURRENT free-only proposal.
# It never validates or applies the unapproved paid reference by default.
import runpy
from pathlib import Path
runpy.run_path(str(Path(__file__).with_name('free-config-check.py')),run_name='__main__')
