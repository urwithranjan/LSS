using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CSC.LSS.ViewModel
{
    public class LfUserForLoginVM
    {
        public int employee_id { get; set; }
        public int company_id { get; set; }
        public int  office_id { get; set; }
        public int user_group_id { get; set; }
        public string company_type_cd { get; set; }
        public string parentcompany { get; set; }
        public int firmdiversityupdated { get; set; }
        public int userdiversityupdated { get; set; }
    }

}
