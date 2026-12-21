import journal from './meta/_journal.json';
import m0000 from './0000_initial_model.sql';
import m0001 from './0001_account_card_art.sql';
import m0002 from './0002_transfers.sql';
import m0003 from './0003_budgets.sql';
import m0004 from './0004_category_colors.sql';
import m0005 from './0005_category_colors_meaning.sql';
import m0006 from './0006_category_icons.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004,
m0005,
m0006
    }
  }
  