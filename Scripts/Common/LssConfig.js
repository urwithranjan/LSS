/* 
* Project: Legal Solutions Suite
* Description:
* 
* Copyright ©2016 Computer Sciences Corporation. All rights reserved.
*/
var mainConfig = "Scripts/Config/config.json";
//if (window.location.href.indexOf("Login") != -1)
//    mainConfig = "../" + mainConfig;
var config = null;

// Use jquery ajax instead of $http module in order to make a synchronous request
$.ajax({
    url: mainConfig,
    async: false,
    success: function (configData) {
        config = configData;
    },
    error: function (e) {
        alert(e);
    }
})

var vDir = config.VDirectory;
var isOnS3 = config.IsOnS3;
var syncOutlookEvent = config.OutlookEventSync;
var apiUrl = config.apiUrl;
var invoiceReportEmailUrl = config.InvoiceReportsFolderPath;
var EmailNotificationPremonition = config.EmailNotificationPremonition;
var ISMUrl = window.location.protocol + "//" + window.location.host + "/" + config.ISMUrl;
var performanceDebugging = config.performanceDebugging;
var IsEncodeingOfAPIurl = config.IsEncodeingOfAPIURL;
//AWS Config
var apiConfig = config.apiConfigForCognito;
if (isOnS3) {
    vDir = ""
    apiConfig.logout_uri = apiConfig.logout_uri  + "Login.html"; // keeping it in different variable so that if logout pages separates out tomorrow, then changes need to be done here and in LssConfig.js only
    apiConfig.redirect_uri = apiConfig.redirect_uri  + "Login.html";
} else {
    apiConfig.logout_uri = apiConfig.logout_uri + vDir + "Login"; // keeping it in different variable so that if logout pages separates out tomorrow, then changes need to be done here and in LssConfig.js only
    apiConfig.redirect_uri = apiConfig.redirect_uri + vDir + "Login";
}
//
var reportKeys = config.reportEncryptKeys;

var baseApiUrl = apiUrl + 'EclWs/';
var authApiUrl = apiUrl + 'EclAuth/';
var userIdKey = '_lssUserIdKey';
var userDataKey = '_lssUserSessionData';
var storageKey = 'CSC.LSS';
var SisenseUrl = config.SisenseUrl;
// show / hide API failure error messages across the application
var showAPIFailureMessage = false;

// menu role index values
var menuRoleAdmin = 0;
var menuRoleNonAdmin = 1;

// File Upload Filter settings

var FileFilter = [".doc", ".docx", ".txt", ".xml", ".csv", ".zip", ".xls", ".xlsx", ".png", ".jpeg", ".dat", ".bx", ".edi", ".pdf",".PDF",".msg"];
var BannerFileFilter = [".png", ".jpeg", ".jpg"];
var FileMaxSize = 12;

// local storage keys
var lsUsrPData = "userProfileData";
var lsEnvData = "envdata";

var defaultDateRegex = /^(((((0[13578])|([13578])|(1[02]))[\-\/\s]?((0[1-9])|([1-9])|([1-2][0-9])|(3[01])))|((([469])|(11))[\-\/\s]?((0[1-9])|([1-9])|([1-2][0-9])|(30)))|((02|2)[\-\/\s]?((0[1-9])|([1-9])|([1-2][0-9]))))[\-\/\s]?\d{4})(\s(((0[1-9])|([1-9])|(1[0-2]))\:([0-5][0-9])((\s)|(\:([0-5][0-9])\s))([AM|PM|am|pm]{2,2})))?$/;

var autoCompMinLength = 3;

var mobileWidth = 720;
var tabletWidth = 1024;
var root = location.protocol + '//' + location.host + '/';
if (vDir != '/')
    root = location.protocol + '//' + location.host + '/' + vDir;
var menuConfig = root + "Scripts/Common/MenuConfig.json";
var menuRoleConfig = root + "Scripts/Common/MenuRoleConfig.json";
var matterInfoIconConfig = root + "Scripts/Common/MatterInfoIconsConfig.json";
var roleBasedScreenConfig = root + "Scripts/Common/RoleBasedScreenConfig.json";
var bannerRoleConfig = root + "Scripts/Common/BannerRoleConfig.json";
var routingConfig = root + "Scripts/Common/RoutingConfig.json";
var loginLangConfig = root + "Scripts/Common/LoginLangConfig.json";

//Common API
//
var getAllPhases = apiUrl + "common/GetAllPhases";
var commonAPI = apiUrl + "common/getcommondata";
var getMenu = apiUrl + "common/getmenu";
var getVisiblePages = apiUrl + "common/getvisiblepages";
var getEnvironmentAPI = apiUrl + "environments/{iEnvId}";
var getEnvironmentsAPI = apiUrl + "common/getenvironments";
var getEnvironmentsByEmailAPI = apiUrl + "common/getenvironmentsbyemail";
var tokenAPI = apiUrl + "token";
var refreshTokenAPI = apiUrl + "refreshToken";
//Cognito APIs and URLs
var tokenFromCognitoAPI = "https://" + apiConfig.Host + ".auth." + apiConfig.AWSRegion + ".amazoncognito.com/oauth2/token";
var logOutCognitoURL = "https://" + apiConfig.Host + ".auth." + apiConfig.AWSRegion + ".amazoncognito.com/logout?client_id=" + apiConfig.CLIENT_ID + "&response_type=code&scope=" + apiConfig.scope + "&logout_uri=" + apiConfig.logout_uri;
var logInCognitoURL = "https://" + apiConfig.Host + ".auth." + apiConfig.AWSRegion + ".amazoncognito.com/login?client_id=" + apiConfig.CLIENT_ID + "&response_type=code&scope=" + apiConfig.scope + "&redirect_uri=" + apiConfig.redirect_uri;
//
var getUserProfile = apiUrl + "common/getuserprofile";
var commonBannerAPI = apiUrl + "common/getbanner";
var commonQuickLinksAPI = apiUrl + "common/getquicklinks";
var commonHelpDetailsAPI = apiUrl + "common/gethelpdetails";
var commonHelpFilesAPI = apiUrl + "common/gethelpfiles";
var commonGetTKInitialsLenghtAPI = apiUrl + "common/gettkinitialslength";
var commonCategoryCodesAPI = apiUrl + "common/getcategorycodes";
var commonSubCategoryCodesAPI = apiUrl + "common/getsubcategorycodes"
var commonEmployeesAPI = apiUrl + "common/getemployees";
var commonEmployeesEmailsAPI = apiUrl + "common/getemployeesemails";
var commonDirectorySearchComboDataAPI = apiUrl + "common/getdirectorysearchcombodata";
var commonDirectoryAdminAPI = apiUrl + "common/getdirectoryadmininfo";
var commonAddDirectoryAPI = apiUrl + "common/adddirectory";
var commonUpdateDirectoryAPI = apiUrl + "common/updatedirectory";
var insertMatterNotesAPI = apiUrl + "common/insertnote";
var editMatterNotesAPI = apiUrl + "common/editnote";
var deleteMatterNoteAPI = apiUrl + "common/deletenote";
var getLawfirmRefTypeCodesForAdd = apiUrl + "common/getlawfirmreftypecodesforadd";
var getRefTypeCodesForAdd = apiUrl + "common/getreftypecodesforadd";
var commonExportFile = apiUrl + "common/getexportfile";
var getRefTypeCodes = apiUrl + "common/getreftypecodes";
var getSystemProcessingOptionsData = apiUrl + "common/getSystemProcessingOptionsData";
var getCssThemesAPI = apiUrl + "common/getcssthemes";
var setChosenCssThemeAPI = apiUrl + "common/setchosencsstheme";
var globalSearchAPI = apiUrl + "common/globalsearch";
var globalSearchSupportDataAPI = apiUrl + "common/globalsearchGetSupportData";
var timeoutAPI = apiUrl + "common/timeout";
var getConvertHtmlToPdfAPI = apiUrl + "common/getConvertHtmltoPdf";
var commonInvoiceDataAPI = apiUrl + "common/getinvoicedata";
var commonInvoiceDataForInvoiceSearchAPI = apiUrl + "common/getinvoicedataForInvoiceSearch";
var isdataExchangeOnForDivAPI = apiUrl + "common/isdataExchangeOnForDiv";
var getBusinessObjectsAPI = apiUrl + "common/getBusinessObjects";
var insertInvoiceFilterSortValuesAPI = apiUrl + "common/InsertInvoiceFilterSortValues";
var InsertGridColumnCriteriaAPI = apiUrl + "common/InsertGridColumnCriteria";
var getGridColumnsCriteriaAPI = apiUrl + "common/getGridColumnsCriteria";
var getGridColumnsExitsCriteriaAPI = apiUrl + "common/GetGridColumnsExitsCriteria";
var IsThirdPartyAddDisabledAPI = apiUrl + "common/IsThirdPartyAddDisabled";
var IsThirdPartyEditDisabledAPI = apiUrl + "common/IsThirdPartyEditDisabled"; //LSS – 7017 

//For attorney
var getCommanDivisionAPI = apiUrl + "common/getDivision";
var getLOBAPI = apiUrl + "common/getLOB";
//For matter option
var getDivisionOfficeAPI = apiUrl + "common/getDivisionOffice";

//LSS-9 Return Invoice To Lawfirm
var returnInvoiceToLawfirmAPI = apiUrl + "common/returninvoicetolawfirm";
var insertInvoiceNotesAPI = apiUrl + "common/insertinvoicenotes";
var insertRefusalAPI = apiUrl + "common/insertrefusal";
var getReturnReasonsAPI = apiUrl + "common/getreturnreasoncodes";
var SystemParentOptionFiledAPI = apiUrl + "common/SystemParentOptionFiled";

//Admin API
var vendorAPI = apiUrl + "vendor/getvendor";
var lawfirmAPI = apiUrl + "lawfirm/getlawfirm";
var activelawfirmAPI = apiUrl + "lawfirm/activegetlawfirm";
var divisionAPI = apiUrl + "lawfirm/getdivision";
var lawfirmActiveAPI = apiUrl + "lawfirm/getactivelawfirm";
var lawfirmOfficeAPI = apiUrl + "lawfirm/getoffice";
var lawfirmListAPI = apiUrl + "lawfirm/getlawfirmlist";
var lawfirmDetailsAPI = apiUrl + "lawfirm/getlawfirmdetails";
var lawfirmCompanyDetailsAPI = apiUrl + "lawfirm/getlawfirmcompanydetails";
var lawfirmOfficeDetailsAPI = apiUrl + "lawfirm/officeDetails";
var usergrpAPI = apiUrl + "lawfirm/getusergroup";
var IsLawFirmAddDisabledAPI = apiUrl + "lawfirm/IsLawFirmAddDisabled";

var getDivisionEmployeesAPI = apiUrl + "division/getdivisionemployees";
var getDivisionRelatedOfficesAPI = apiUrl + "division/getdivisionrelatedoffices";
var getDivisionOfficeCodesAPI = apiUrl + "division/getdivisionofficecodes";
var getDivisionCurrencyCodesAPI = apiUrl + "division/getdivisioncurrencycodes";
var getDivisioncategoryCodesAPI = apiUrl + "division/getDivisioncategoryCodes";

var updateLawFirmAPI = apiUrl + "lawfirm/updatelawfirm";
var deleteLawFirmAPI = apiUrl + "lawfirm/deletelawfirm";
var addLawFirmAPI = apiUrl + "lawfirm/addlawfirm";

var lawFirmAddressDataAPI = apiUrl + "lawfirm/getlawfirmaddressdata";
var addLawFirmOfficeAPI = apiUrl + "lawfirm/addlawfirmoffice";
var updateLawFirmOfficeAPI = apiUrl + "lawfirm/updatelawfirmoffice";
var deleteLawFirmOfficeAPI = apiUrl + "lawfirm/deletelawfirmoffice";

var updateLawFirmEmployeeAPI = apiUrl + "lawfirm/updatelawfirmemployee";
var addLawFirmEmployeeAPI = apiUrl + "lawfirm/addlawfirmemployee";
var deleteLawFirmEmployeeAPI = apiUrl + "lawfirm/deletelawfirmemployee";
var GetPracticeAreasAPI = apiUrl + "lawfirm/getPracticeAreas";
var lawfirmEmployeeAPI = apiUrl + "lawfirm/getemployees";
var lawfirmDivisionAPI = apiUrl + "lawfirm/getdivisions";
var lawfirmDivisionOfficeAPI = apiUrl + "lawfirm/getdivisionoffices";
var lawfirmTKCatCodeAPI = apiUrl + "lawfirm/gettkcatcode";
var lawfirmLOBAPI = apiUrl + "lawfirm/getlineofbusinesses";
var lawfirmLOBTypeCodesAPI = apiUrl + "lawfirm/getlawfirmlobtypecodes";
var lawfirmLOBDetailsAPI = apiUrl + "lawfirm/getlineofbusinessdetails";
var addLOBTypeEntryAPI = apiUrl + "lawfirm/addlobtypeentry";
var updateLOBTypeEntryAPI = apiUrl + "lawfirm/updatelobtypeentry";
var deleteLOBTypeEntryAPI = apiUrl + "lawfirm/deletelobtypeentry";
var employeeRatesToCopyAPI = apiUrl + "Lawfirm/EmployeeRatesToCopy";
var getLawFirmMattersToClone = apiUrl + "Lawfirm/GetMattersToClone";
var addLawfirmTKRateAPI = apiUrl + "lawfirm/addlawfirmtimekeeperrate";
var CloneLawFirmMatters = apiUrl + "Lawfirm/CloneMatters";
var lawfirmDocDetailsAPI = apiUrl + "lawfirm/GetLawfirmDocumentDetails";
var insertLawfirmDocumentAPI = apiUrl + "lawfirm/InsertLawfirmDocument";
var openLawFirmDocumentAPI = apiUrl + "lawfirm/OpenLawFirmDocument";
var senduploaddocumentmail = apiUrl + "lawfirm/senduploaddocumentmail";
var GetToEmailAddressAPI = apiUrl + "lawfirm/GetToEmailAddress";

// Lawfirm Employee Diversity changes
var GetGenderAPI = apiUrl + "lawfirm/getGender";
var GetEthnicityAPI = apiUrl + "lawfirm/getEthnicity";
var GetOtherTKIdentifierAPI = apiUrl + "lawfirm/getOtherTKIdentifier";
var GetLawFirmCertificationAPI = apiUrl + "lawfirm/getLawFirmCertification";
var CheckIfGenderTableHasDataAPI = apiUrl + "lawfirm/CheckIfGenderTableHasData";
var CheckIfEthnicityTableHasDataAPI = apiUrl + "lawfirm/CheckIfEthnicityTableHasData";
var CheckIfOtherTkIdentifierTableHasDataAPI = apiUrl + "lawfirm/CheckIfOtherTkIdentifierTableHasData";
var CheckIfLawFirmCertificationTableHasDataAPI = apiUrl + "lawfirm/CheckIfLawFirmCertificationTableHasData";

var getPrimaryBillingAPI = apiUrl + "common/getprimarybilling";

var getPrimaryContactsAPI = apiUrl + "common/GetPrimaryContacts";
var getRelationshipPartnerAPI = apiUrl + "common/GetRelationshipPartners";

var getStateDataAPI = apiUrl + "common/getstatedata";

var getlocalizationAPI = apiUrl + "common/getlocalization";

var getRequiredFieldsAPI = apiUrl + "common/getrequiredfields";
var InsertUpdateProfileDataAPI = apiUrl + "common/InsertUpdateProfileData";
var GetProfilePhotoAPI = apiUrl + "common/GetProfilePhoto";
var GetNotificationTodoAPI = apiUrl + "common/GetNotificationTodo";
var GetBasicProfileDetailsAPI = apiUrl + "common/GetBasicProfileDetails";
var UpdateBasicProfileAPI = apiUrl + "common/UpdateBasicProfile";

//Admin - Maintenance
var getMaintanceInvoicesAPI = apiUrl + "Maintenance/GetMaintanceInvoices";
var getMaintanceMattersAPI = apiUrl + "Maintenance/GetMaintanceMatters";
var getTransferDataAPI = apiUrl + "Maintenance/GetTransferData";
var getBulkTransferDataAPI = apiUrl + "Maintenance/GetBulkTransferData";
var getDivisionOfficesDataAPI = apiUrl + "Maintenance/GetDivisionOfficesData";
var matterTransferAPI = apiUrl + "Maintenance/MatterTransfer";
var matterBcrTransferAPI = apiUrl + "Maintenance/MatterBcrTransfer";
var deleteMaintMatterAPI = apiUrl + "Maintenance/DeleteMaintMatter";
var deleteMaintInvoiceAPI = apiUrl + "Maintenance/DeleteMaintInvoice";
var releaseMaintInvoiceAPI = apiUrl + "Maintenance/ReleaseMaintInvoice";
var InvoiceTransferAPI = apiUrl + "Maintenance/InvoiceTransfer";
var UpdateInvoiceAPI = apiUrl + "Maintenance/UpdateInvoice";
var cancelAppealAPI = apiUrl + "Maintenance/CancelAppeal";
var cancelReconsiderationAPI = apiUrl + "Maintenance/CancelReconsideration";
var getInvoiceFinalizedTypesAPI = apiUrl + "Maintenance/GetInvoiceFinalizedTypes";
var InvoiceFinalizationAPI = apiUrl + "Maintenance/InvoiceFinalization";
var getMaintenanceSearchCriteriaAPI = apiUrl + "Maintenance/GetMaintenanceSearchCriteria";
var getMatterMaintenanceSearchCriteriaAPI = apiUrl + "Maintenance/GetMatterMaintenanceSearchCriteria"
var getInvoiceDetailsAPI = apiUrl + "Maintenance/GetInvoiceDetails";
var isInvoiceExistinDTUAPI = apiUrl + "Maintenance/IsInvoiceExistinDTU";
var getMaintenanceSupportDataAPI = apiUrl + "Maintenance/getSupportData";
var getSearchCriteriaFilterAPI = apiUrl + "Maintenance/GetSearchCriteriaFilter";
var insertSearchCriteriaFilterAPI = apiUrl + "Maintenance/InsertSearchCriteriaFilter";

//Admin - Timekeeper
var timekeeperDivisionListAPI = apiUrl + "timekeeper/getdivisionlist";
var timekeeperRatesListAPI = apiUrl + "timekeeper/gettimekeeperratesdata";
var timekeeperDeclineNotesAPI = apiUrl + "timekeeper/gettimekeeperdeclinenotes";
var updateTKDetailsAPI = apiUrl + "timekeeper/updatetimekeeperdetails";
var deleteTKDetailsAPI = apiUrl + "timekeeper/deletetimekeeperdetails";
var updateTKGlobalRateAPI = apiUrl + "timekeeper/updatetimekeeperglobalrate";
var getDeclineNotesDefaultCommentsAPI = apiUrl + "timekeeper/getdeclinenotesdefaultcomments";
var getTimekeeperDetailsAPI = apiUrl + "timekeeper/gettimekeeperdetails";
var IsLOBVisibleApi = apiUrl + "timekeeper/IsLOBVisible";
var IsLawFirmEditDisabledAPI = apiUrl + "timekeeper/IsLawFirmEditDisabled";

//Admin - SupportData
var getSupportTableNamesAPI = apiUrl + "supportdata/getsupporttablenames";
var getSupportTableDataAPI = apiUrl + "supportdata/getsupporttabledata";
var getOneColumnDataAPI = apiUrl + "supportdata/getonecolumndata";
var getThreeColumnsDataAPI = apiUrl + "supportdata/getthreecolumnsdata";
var getUserGroupCodeDataAPI = apiUrl + "supportdata/getusergroupcodedata";
var getDDLTemplateDataAPI = apiUrl + "supportdata/getddltemplatedata";
var getABRValuesDataAPI = apiUrl + "supportdata/getabrvaluesdata";
var alterSupportTableDataAPI = apiUrl + "supportdata/altersupporttabledata";
var getCategoryDataAPI = apiUrl + "supportdata/getcategorydata";
var getCollegeDataAPI = apiUrl + "supportdata/getcollegedata";
var getComplianceCommentsAPI = apiUrl + "supportdata/getcompliancecomments";
var getCurrencyRateDataAPI = apiUrl + "supportdata/getcurrencyratedata";
var getFlatFeeDataAPI = apiUrl + "supportdata/getflatefeedata";
var getEcfDivisionMapDataAPI = apiUrl + "supportdata/getecfdivisionmapdata";
var getAutoCloneEnableFirmAPI = apiUrl + "supportdata/getmatterautoclonefirmdata";//LSS-8304 
var getEcfDocumentMapDataAPI = apiUrl + "supportdata/getecfdocumentmapdata";
var getJurisdictionTypeDataAPI = apiUrl + "supportdata/getjurisdictiontypedata";
var getNotesReferenceCodesAPI = apiUrl + "supportdata/getnotesreferencecodes";
var getAppealPhrasesAPI = apiUrl + "supportdata/getappealphrases";
var getOfficeCodesDataAPI = apiUrl + "supportdata/getofficecodesdata";
var getSubCategoryDataAPI = apiUrl + "supportdata/getsubcategorydata";
var getSubSpecialtyDataAPI = apiUrl + "supportdata/getsubspecialtydata";
var getLOBAliasDataAPI = apiUrl + "supportdata/getlobaliasdata";
var getAccessNamesAPI = apiUrl + "supportdata/getaccessnames";
var getABRVariableNamesAPI = apiUrl + "supportdata/getabrvariablenames";
var getAllDivisionNamesAPI = apiUrl + "supportdata/getalldivisionnames";
var getStatesListAPI = apiUrl + "supportdata/getstateslist";
var getCountriesListAPI = apiUrl + "supportdata/getcountrieslist";
var getCaseTypeCodesListAPI = apiUrl + "supportdata/getcasetypecodeslist";
var getRegionCodesAPI = apiUrl + "supportdata/getregioncodes";
var getUserNamesAPI = apiUrl + "supportdata/getUserName";
var getSpecialtyCodeAPI = apiUrl + "supportdata/getspecialtycode";
var getLOBCodeAPI = apiUrl + "supportdata/getlineofbusinesscodes";
var getCommentsLookupAPI = apiUrl + "supportdata/getcomments";
var getComplianceCodesLookupAPI = apiUrl + "supportdata/getcompliancecodes";
var getCurrencyCodeAPI = apiUrl + "supportdata/getcurrencycode";
var getAllDocumentTypeAPI = apiUrl + "supportdata/getalldocumenttype";
var getSupportTranslationDataTableNameAPI = apiUrl + "supportdata/GetSupportTranslationDataTableName";
var getSupportCulturesAPI = apiUrl + "supportdata/GetSupportCultures";
var getTranslatedSupportDataAPI = apiUrl + "supportdata/GetTranslatedSupportData";
var insertUpdateDeleteTranslatedSupportDataAPI = apiUrl + "supportdata/InsertUpdateDeleteTranslatedSupportData";
var getProgramNamesAPI = apiUrl + "supportdata/getprogramnames";
var getStrategyDataAPI = apiUrl + "supportdata/GetStrategyList";
var getCatastropheCodesAPI = apiUrl + "supportdata/getcatastrophecodes";
var getNoticeLetterCommentsAPI = apiUrl + "supportdata/GetNoticeLetterComments";

//Admin - Approval Maintenance
var getApprovalMaintProcessIndAPI = apiUrl + "ApprovalMaintenance/ApprovalProcessInd";
var getApprovalAmountsAPI = apiUrl + "ApprovalMaintenance/ApprovalAmounts";
var getOverlappingApprovalAmountsAPI = apiUrl + "ApprovalMaintenance/OverlappingApprovalAmounts";
var getApprovalDivisionsAPI = apiUrl + "ApprovalMaintenance/Divisions";
var getApprovalApproversAPI = apiUrl + "ApprovalMaintenance/Approvers";
var insertApprovalAmountAPI = apiUrl + "ApprovalMaintenance/ApprovalAmounts?approverId={approverId}&divisionId={divisionId}&effectiveFromDt={effectiveFromDt}&effectiveToDt={effectiveToDt}&defaultApprovalAmt={defaultApprovalAmt}&payRedLockInd={payRedLockInd}";
var updateApprovalAmountAPI = apiUrl + "ApprovalMaintenance/ApprovalAmounts?approverId={approverId}&divisionId={divisionId}&origEffFromDt={origEffFromDt}&effectiveFromDt={effectiveFromDt}&effectiveToDt={effectiveToDt}&defaultApprovalAmt={defaultApprovalAmt}&payRedLockInd={payRedLockInd}";
var deleteApprovalAmountAPI = apiUrl + "ApprovalMaintenance/ApprovalAmounts?keys={keys}";
var getApprovalRuleStructuresAPI = apiUrl + "ApprovalMaintenance/RuleStructures";
var getApprovalChainKeyCodesAPI = apiUrl + "ApprovalMaintenance/ChainKeyCodes";
var getApprovalKeyListAPI = apiUrl + "ApprovalMaintenance/KeyList";
var getApprovalChainAPI = apiUrl + "ApprovalMaintenance/ApprovalChain";
var getApprovalSupportDataAPI = apiUrl + "ApprovalMaintenance/SupportData";
var insertApprovalChainKeyAPI = apiUrl + "ApprovalMaintenance/ApprovalChainKey?ruleId={ruleId}&idValue1={idValue1}&idValue2={idValue2}&idValue3={idValue3}&idValue4={idValue4}&idValue5={idValue5}&employeeId={employeeId}";
var saveApproverOnApprovalChainAPI = apiUrl + "ApprovalMaintenance/ApproverOnApprovalChain?approvalChainId={approvalChainId}&approvalChainKeyId={approvalChainKeyId}&approverEmployeeId={approverEmployeeId}" +
    "&approvalTypeId={approvalTypeId}&minAmount={minAmount}&maxAmount={maxAmount}&proxyId={proxyId}&nextApproverId={nextApproverId}&restartdate={restartdate}&reenddate={reenddate}&updatedBy={updatedBy}";
var deleteApproverOnApprovalChainAPI = apiUrl + "ApprovalMaintenance/ApproverOnApprovalChain?approvalChainId={approvalChainId}&updatedBy={updatedBy}";

//Budget Approval Maintenance
var getBudgetApprovalChainAPI = apiUrl + "BudgetApprovalMaintenance/ApprovalChain";
var SearchApproverInChainAPI = apiUrl + "BudgetApprovalMaintenance/ApproverSearch";
var getBudgetApprovalSupportDataAPI = apiUrl + "BudgetApprovalMaintenance/SupportData";
var saveBudgetApproverOnApprovalChainAPI = apiUrl + "BudgetApprovalMaintenance/ApproverOnApprovalChain?approvalChainId={approvalChainId}&approverEmployeeId={approverEmployeeId}" +
    "&&maxAmount={maxAmount}&proxyId={proxyId}&nextApproverId={nextApproverId}&restartdate={restartdate}&reenddate={reenddate}&updatedBy={updatedBy}";
var deleteBudgetApproverOnApprovalChainAPI = apiUrl + "BudgetApprovalMaintenance/ApproverOnApprovalChain?approvalChainId={approvalChainId}&updatedBy={updatedBy}";
var insertMatterEventsDueAPI = apiUrl + "BudgetApprovalMaintenance/InsertMatterEventsDue?matterId={matterId}&claimantId={claimantId}&respPartyId={respPartyId}&firmId={firmId}&adjusterId={adjusterId}&dueDt={dueDt}&eventTypeId={eventTypeId}&nextEventTypeId={nextEventTypeId}&lastUpdatedBy={lastUpdatedBy}&todoDescr={todoDescr}";

//Quick Links
var getQuickLinksAPI = apiUrl + "Quicklinks/GetQuickLinks";
var getQuickLinkSupportDataAPI = apiUrl + "Quicklinks/GetQuickLinkSupportData";
var saveQuickLinkAPI = apiUrl + "Quicklinks/SaveQuickLink?quickLinkId={quickLinkId}&quickLinkName={quickLinkName}&quickLinkTitle={quickLinkTitle}&userGroupId={userGroupId}&pageId={pageId}";
var deleteQuickLinkAPI = apiUrl + "Quicklinks/DeleteQuickLink?quickLinkId={quickLinkId}";

//Admin - No Fault Office state Maintenanace
var GetNoFaultOfficeAndStatesAPI = apiUrl + "Admin/getnofaultofficeandstates";
var NoFaultOfficesStatesInsertUpdateDeleteAPI = apiUrl + "Admin/nofaultofficesstatesinsertupdatedelete";

//Login API
var validateloginAPI = apiUrl + "login/validatelogin";
var changePasswordAPI = apiUrl + "changepassword";
var resetPasswordAPI = apiUrl + "resetpassword";

//Invoice API
var getInvoiceGridAPI = apiUrl + "InvoiceSubmissionStatus/GetInvoiceStatusData";
var WithDrawInvoiceAPI = apiUrl + "InvoiceSubmissionStatus/WithdrawInvoice";
var GetReturnedReasonNotesAPI = apiUrl + "InvoiceSubmissionStatus/GetReturnedReasonNotes";
var IsFirmActiveAPI = apiUrl + "InvoiceSubmissionStatus/IsFirmActive";
var getInvoiceExpenseReceiptsAPI = apiUrl + "invoice/GetInvoiceExpenseReceipts";
var openInvoiceDocumentAPI = apiUrl + "invoice/OpenInvoiceDocument";
var insertExpenseReceiptAPI = apiUrl + "invoice/InsertExpenseReceipt";
var getAppealInvoiceDocumentsAPI = apiUrl + "invoice/GetAppealInvoiceDocuments";
var getMatterLevelComplianceData = apiUrl + "invoice/GetMatterLevelComplianceData";
var openAppealDocumentAPI = apiUrl + "invoice/OpenAppealDocument";
var deleteAppealDocumentAPI = apiUrl + "invoice/DeleteInvAppealDocument";
var insertAppealDocumentsAPI = apiUrl + "invoice/InsertAppealDocuments";
var checkCompanyNameForAuditorAPI = apiUrl + "invoice/CheckCompanyNameForAuditor";
//Response Home page
var getInvoicesPendingForResponseAPI = apiUrl + "InvoicesPendingForResponse/GetInvoices";
var searchInvoicesPendingForResponseAPI = apiUrl + "InvoicesPendingForResponse/SearchInvoices";


//Appeal Home page
var getInvoiceDataAPI = apiUrl + "Appeal/GetInvoiceData";
var searchInvoiceDataAPI = apiUrl + "Appeal/SearchInvoiceData";
var getInvoiceSearchCriteriaAPI = apiUrl + "Appeal/GetAppealSearchCriteria";
var lockInvoiceAPI = apiUrl + "Appeal/LockInvoice";
var cancelReconsiderAPI = apiUrl + "Appeal/CancelReconsider";
var releaseLockAPI = apiUrl + "Appeal/ReleaseLocks";
var getApprovalProcessIndAPI = apiUrl + "Appeal/GetApprovalProcessInd";
var getSystemProcessingOptionsAPI = apiUrl + "Appeal/GetSystemProcessingOptions";
var getMaxCountAssignInvoiceSelectionAPI = apiUrl + "Appeal/GetMaxCountAssignInvoiceSelection";
var resetMilestoneAPI = apiUrl + "Appeal/ResetMilestone";
var getValidInvoiceforAppeal = apiUrl + "Appeal/ValidInvoiceForAppeal";
var checkForAppealRulesValidation = apiUrl + "Appeal/checkForAppealRulesValidation";
var checkhasInvBeenReconsideredAPI = apiUrl + "Appeal/checkhasInvBeenReconsidered";
var updateInvoicesCurrentMilestoneToAplAPI = apiUrl + "Appeal/updateInvoicesCurrentMilestoneToApl";
var isInvoiceLockedAPI = apiUrl + "Appeal/isInvoiceLocked";
var isPhaseResolutionAPI = apiUrl + "Appeal/isPhaseResolution";
var SetMilestoneforCurrentInvoiceAPI = apiUrl + "Appeal/SetMilestoneforCurrentInvoice";
var getInvoiceLockedByIdAPI = apiUrl + "invoice/getInvoiceLockedById"

//Invoice Third Party Expense
var getSearchOptionsAPI = apiUrl + "ThirdPartyExpense/GetSearchOptions";
var getTPExpenseAPI = apiUrl + "ThirdPartyExpense/GetTPExpense";
var getTPExpenseByExpenseIdAPI = apiUrl + "ThirdPartyExpense/GetTPExpenseByExpenseId";
var getExpenseLineItemsAPI = apiUrl + "ThirdPartyExpense/GetExpenseLineItems";
var insertDocumentUploadAPI = apiUrl + "ThirdPartyExpense/InsertDocumentUpload";
var updateTPExpenseAPI = apiUrl + "ThirdPartyExpense/UpdateTPExpense";
var InsertDocForTPEAPI = apiUrl + "ThirdPartyExpense/InsertDocForTPE";
var UpdateTPEFinalAPI = apiUrl + "ThirdPartyExpense/UpdateTPEFinal";
var getTPEExpenseReserveAPI = apiUrl + "ThirdPartyExpense/GetTPEExpenseReserve";
var checkPaymentTypeCdExistsTPEAPI = apiUrl + "ThirdPartyExpense/checkPaymentTypeCdExistsTPE";
var getInvoicesAmountsTPEAPI = apiUrl + "ThirdPartyExpense/GetInvoicesAmountsTPE";
var getTPEDocumentDetailsAPI = apiUrl + "ThirdPartyExpense/GetTPEDocumentDetails";
var getUTBMSExpenseCodesAPI = apiUrl + "ThirdPartyExpense/GetUTBMSExpenseCodes";
var openTPEDocumentAPI = apiUrl + "ThirdPartyExpense/OpenTPEDocument";
var getTPEDocumentHistoryLatestAPI = apiUrl + "ThirdPartyExpense/GetTPEDocumentHistoryLatest";
var getValueMinLimitTPEDocsAPI = apiUrl + "ThirdPartyExpense/GetValueMinLimitTPEDocs";
var deleteExpenseAPI = apiUrl + "ThirdPartyExpense/DeleteExpense";
var chkDuplicateTPEAPI = apiUrl + "ThirdPartyExpense/ChkDuplicateTPE";
var getDuplicateTPEAPI = apiUrl + "ThirdPartyExpense/GetDuplicateTPE";
var getMattersForTPEAPI = apiUrl + "ThirdPartyExpense/getmattersforTPE";
var getApprovalAmountInfoForTPEAPI = apiUrl + "ThirdPartyExpense/getApprovalAmountInfoForTPE";
var TPEDataExchangeOnAPI = apiUrl + "ThirdPartyExpense/TPEDataExchangeOn";

//Matter API
var getDivisionsAPI = apiUrl + "matter/getdivisions";
var getDivisionOfficesAPI = apiUrl + "matter/getdivisionoffices";
var getMattersAPI = apiUrl + "matter/getmatters";
var getVendorsAPI = apiUrl + "matter/getvendors";
var getLawFirmOfficesAPI = apiUrl + "matter/getLawFirmOffices";
var getPContactNameForFirmOfficeAPI = apiUrl + "matter/GetPContactNameForFirmOffice";
var getOfficeEmail = apiUrl + "matter/getOfficeEmail";
var getMatterInfoAPI = apiUrl + "matter/getmatterinfo";
var getPermissionsForUserGroupAPI = apiUrl + "matter/PermissionsForUserGroup";
var getOccurrenceIdUsingMatterIdAPI = apiUrl + "matter/getoccid";
var getMatterNotesAPI = apiUrl + "matter/getallnotes";
var getDepositionSummaryAPI = apiUrl + "matter/getallDeposition";
var InsertDepositionSummaryAPI = apiUrl + "matter/InsertDepositionSummary";
var UpdateDepositionSummaryAPI = apiUrl + "matter/UpdateDepositionSummary";
var deleteDepositionAPI = apiUrl + "matter/DeleteDeposition";
var deleteDepositionDocsAPI = apiUrl +"matter/DeleteDepositionDocs";
var getDepositionDocCategoryId = apiUrl + "matter/getDepositionDocCategoryId";
var getallDepositionDocsAPI = apiUrl + "matter/getallDepositionDocsAPI";
var getSelectedNoteAPI = apiUrl + "common/getselectednote";
var updateMatterFirmStatusAPI = apiUrl + "matter/updatematterfirmstatus"
var UpdateMatterProcessingOptionsAPI = apiUrl + "matter/updatematterprocessingoptions";
var updateMatterDataAPI = apiUrl + "matter/updatematterdata"
var updateMatterVenueAPI = apiUrl + "matter/updatemattervenue"
var updateMatterClaimInfoAPI = apiUrl + "matter/updatematterclaiminfo"
var updateMatterPolicyInfoAPI = apiUrl + "matter/updatematterpolicyinfo"
var updateMatterClaimCoveragesAPI = apiUrl + "matter/updatematterclaimcoverages"
var updateMatterClaimantsAPI = apiUrl + "matter/updatematterclaimants"
var deleteMatterClaimantsAPI = apiUrl + "matter/deletematterclaimants"
var resetTrialDateNotifyIndAPI = apiUrl + "matter/resettrialdatenotifyind";
var deleteMatterCoverageAPI = apiUrl + "matter/deletemattercoverage"
var addMatterClaimantAPI = apiUrl + "matter/addmatterclaimant"
var getdivisionAPI = apiUrl + "matter/GetDivisionForMatterId";
var getMatterClaimantsInfoAPI = apiUrl + "matter/getmatterclaimantsinfo";
var getMatterCountyAPI = apiUrl + "matter/getcounties";
var getMatterDistrictsAPI = apiUrl + "matter/getdistricts";
var GetMatterFirmsAPI = apiUrl + "matter/GetMatterFirms";
var InsertMatterFirmAPI = apiUrl + "matter/InsertMatterFirm";
var AllowDenyBillingAPI = apiUrl + "matter/AllowDenyBilling";
var deleteMatterFirmMultiAPI = apiUrl + "matter/deleteMatterFirmMulti";
var getSelectAllowMultipleFirmMatterIndAPI = apiUrl + "matter/GetSelectAllowMultipleFirmMatterInd";
var getAuditorAssignDlgDataAPI = apiUrl + "matter/getAuditorAssignDlgData";
var sendAuditorMailAPI = apiUrl + "matter/sendAuditorMail";
var getJurisdictionsAPI = apiUrl + "matter/getjurisdictions";
var getStatesAPI = apiUrl + "matter/getstates";
//Create Matter API
var getCreateMatterScreenDetailsAPI = apiUrl + "matter/getcreatematterdetails";
var searchClaimantsAPI = apiUrl + "matter/searchclaimants";
var getAllClaimantsAPI = apiUrl + "matter/getallclaimants";
var validateMatterAPI = apiUrl + "matter/validatematter";
var submitMatterAPI = apiUrl + "matter/submitmatter";
var UpdateEvalAPI = apiUrl + "matter/UpdateEval";
var GetDocumentHeaderProcAPI = apiUrl + "matter/GetDocumentHeaderProcedure";
var PushDataIfRequiredAPI = apiUrl + "matter/PushDataIfRequired";
var GetDuplicateCandidatesAPI = apiUrl + "matter/GetDuplicateCandidates";
var StrategydefaultAPI = apiUrl + "matter/GetStrategydefault";
var interimreportreminderAPI = apiUrl + "matter/interimreportreminder";

//Matter Info - Attorney Rating API
var getAttorneyRatingFactorScaleMinMaxAPI = apiUrl + "matterinfo/GetAttorneyRatingFactorScaleMinMax";
var getAllAttorneyBySubmittedAPI = apiUrl + "matterinfo/GetAllAttorneyBySubmitted";
var getAttorneyRatingReportAPI = apiUrl + "matterinfo/GetAttorneyRatingReport";
var getAttorneyRatingsAPI = apiUrl + "matterinfo/GetAttorneyRatings";
var UpdateAttorneyRatingAPI = apiUrl + "matterinfo/UpdateAttorneyRating";
var InsertAttorneyRatingAPI = apiUrl + "matterinfo/InsertAttorneyRating";

//Matter Info - Matter Directory API
var getMatterDirectoryCategoryAPI = apiUrl + "matterinfo/GetMatterDirectoryCategories";
var getMatterDirectoryDataAPI = apiUrl + "matterinfo/GetMatterDirectoryData";
var insertMatterDirectoryContactAPI = apiUrl + "matterinfo/InsertMatterDirectoryContact";
var deleteMatterDirectoryContactAPI = apiUrl + "matterinfo/DeleteMatterDirectoryContact";

//Matter Info - Disposition API
var GetClaimantsAPI = apiUrl + "matterinfo/GetClaimants";
var GetCaseTypesListAPI = apiUrl + "matterinfo/GetCaseTypes";
var GetDispositionTypesAPI = apiUrl + "matterinfo/GetDispositionTypes";
var GetMatterClaimantCloseStatusAPI = apiUrl + "matterinfo/GetMatterClaimantCloseStatus";
var DispositionSaveClaimantAPI = apiUrl + "matterinfo/DispositionSaveClaimant";
var CloseClaimantAPI = apiUrl + "matterinfo/CloseClaimant";
var ReopenClaimantAPI = apiUrl + "matterinfo/ReopenClaimant";
var CloseMatterValidateAPI = apiUrl + "matterinfo/CloseMatterValidate";
var GetSelectedCaseTypeIdAPI = apiUrl + "matterinfo/GetSelectedCaseType";
var UpdateEvalSpecialFactorsAPI = apiUrl + "matter/UpdateEvalSpecialFactors";
var getAccTypeCnt = apiUrl + "matterinfo/getAccTypeCnt";
var GetMatterStatusIdAPI = apiUrl + "matter/GetMatterStatusId";
//Matter Info - Damage Assessment API
var GetDamageAssessmentAPI = apiUrl + "matterinfo/GetDamageAssessmentData";
var SaveDamageAssessmentAPI = apiUrl + "matterinfo/SaveDamageAssessmentData";

//Matter Document API
var getApplyTemplateSettingsAPI = apiUrl + "matter/getApplyTemplateSettings";
var getDocumentFolderList = apiUrl + "matter/getCategory";
var getBudgetDocCategoryId = apiUrl + "matter/getBudgetDocCategoryId";
var renameDocumentFolderName = apiUrl + "matter/reNameFolder";
var createNewDocumentFolder = apiUrl + "matter/createNewFolder";
var upLoadDocDocument = apiUrl + "matter/addDocument";
var getDocumentList = apiUrl + "matter/getdocuments";
var saveDocumentDetail = apiUrl + "matter/fileUpdate";
var DeleteDocument = apiUrl + "matter/fileDelete";
var DownloadDocument = apiUrl + "matter/fileDownload";
var checkUserAccesstoDocAPI = apiUrl + "matter/checkUserAccesstoDoc";
var DownloadApprochTrialReportAPI = apiUrl + "report/downloadapprtrialreport";
var MatterSummaryAPI = apiUrl + "matter/getmattersummarydata";
var CheckInvoiceExistAPI = apiUrl + "matter/isinvoiceattached";
var GetMatterInvoiceDataAPI = apiUrl + "matter/getinvoicedata";
var CheckDocumentAttachedAPI = apiUrl + "matter/isdocumentattached";
var GetDocumentFileDetailsAPI = apiUrl + "matter/retrivedocumentdetails";
var RetriveDocumentFileAPI = apiUrl + "matter/retrivedocumentsfile";
var BuildInvoiceRecapLetterAPI = apiUrl + "matter/invoicerecapletter";
var BuildInvoiceRecapLetterRcoAPI = apiUrl + "matter/invoicerecapletterrco";
var BuildNotificationLetterPageAPI = apiUrl + "matter/invoicenotificationletter";
var BuildAppealLetterAPI = apiUrl + "matter/invoiceappealletter";
var BuildPreliminaryReport = apiUrl + "matter/invoicepreliminaryreport";
var SendmailForMatterSummaryReportAPI = apiUrl + "matter/sendmailformattersummaryreport";
var CheckNonPanelDivIndAPI = apiUrl + "matter/checknonpaneldivind";
var CheckFADocForMatterAPI = apiUrl + "matter/checkfadocformatter";
var SendmailForMatterSummaryDocumentReportAPI = apiUrl + "matter/sendemailandaddtodocumentmanagement";
var PdfIndicatorAPI = apiUrl + "matter/pdfindicator";
var CheckReceiptAttachedAPI = apiUrl + "matter/isreceiptattached";
var GetReconVersionsAPI = apiUrl + "matter/getreconversions";
var fileDeletefromLSSAPI = apiUrl + "matter/fileDeletefromLSS";
var getDocumentManagementEmailInfo = apiUrl + "matter/getDocumentManagementEmailInfo";
var GetToEmailAddressforDocumentAPI = apiUrl + "matter/getToEmailAddressforDocument";
var senduploaddocumentmailtofirm = apiUrl + "matter/senduploaddocumentmailtofirm";
var GetMatterFirmStatusAPI = apiUrl + "matter/GetMatterFirmStatus";


//Tools API
//var todosAPI = apiUrl + "todos/{eventTypeId}/{rowsPerSize}/{pageNumber}/{sortOrder}/{filterData}";
var todosAPI = apiUrl + "todos/GetTodos";
var deleteTodosAPI = apiUrl + "todos/{eventTypeId}?todoList={todoList}&newFlag={newFlag}"
var todoCatsAPI = apiUrl + "todos/cats";
var getDashboardAPI = apiUrl + "DashBoard/GetDashboardData";

var getCalMatterListAPI = apiUrl + "Calendar/GetAllMatterList";
var getCalMatterListByDateAPI = apiUrl + "Calendar/GetMatterListByDate";

var getCalEventsByMatterIdAPI = apiUrl + "Calendar/GetAllEventsByMatterId";
var getCalendarEventsAPI = apiUrl + "Calendar/GetCalendarEvents";
var getCalEventsByMatterByDateAPI = apiUrl + "Calendar/GetAllEventsByMatterByDate";
var getCalEventsByMatterByDateGlobalAPI = apiUrl + "Calendar/GetAllEventsByMatterByDateGlobal";
var getMatterEventsByAllAPI = apiUrl + "Calendar/GetMatterEventsByAll";

var InsertMatterEventAPI = apiUrl + "Calendar/InsertMatterEvent";
var UpdateMatterEventAPI = apiUrl + "Calendar/UpdateMatterEvent";
var MatterEventSetDeleteAPI = apiUrl + "Calendar/MatterEventSetDelete";

//Tools Law Firm Lookup
var getDivisionsAllAPI = apiUrl + "LawFirmLookup/GetDivisionsAll";
var getCaseTypesAPI = apiUrl + "LawFirmLookup/GetCaseTypes";
var getlawfirmTypeCodesAPI = apiUrl + "LawFirmLookup/GetlawfirmTypeCodes";
var getLineOfBusinessAllAPI = apiUrl + "LawFirmLookup/GetLineOfBusinessAll";
var getLkUpPracticeAreasAPI = apiUrl + "LawFirmLookup/GetLkUpPracticeAreas";
var getLkUpCountriesAPI = apiUrl + "LawFirmLookup/GetLkUpCountries";
var getLkUpStatesAPI = apiUrl + "LawFirmLookup/GetLkUpStates";
var getLkUpCitiesByStateAPI = apiUrl + "LawFirmLookup/GetLkUpCitiesByState";
var getLkUpJurisdictionAPI = apiUrl + "LawFirmLookup/GetLkUpJurisdiction";
var getLkUpFedDistrictAPI = apiUrl + "LawFirmLookup/GetLkUpFedDistrict";
var getLkUpSearchResultsForFirmAPI = apiUrl + "LawFirmLookup/GetLkUpSearchResultsForFirm";
var getLkUpSearchResultsForLawyerAPI = apiUrl + "LawFirmLookup/GetLkUpSearchResultsForLawyer";
var getLkUpTKDetailAPI = apiUrl + "LawFirmLookup/GetTKDetail";
var getPracticeAreaAPI = apiUrl + "LawFirmLookup/GetPracticeArea";
var getEmpPracticeAreaAPI = apiUrl + "LawFirmLookup/GetEmpPracticeArea";
var LoadLawyerLicenseDropDownAPI = apiUrl + "LawFirmLookup/LoadLawyerLicensedata";
var UpdateLawyerLicenseInfoAPI = apiUrl + "LawFirmLookup/UpdateLawyerLicenseInfo";
var InsertLawyerLicenseInfoAPI = apiUrl + "LawFirmLookup/InsertLawyerLicenseInfo";
var DeleteLawyerLicenseInfoAPI = apiUrl + "LawFirmLookup/DeleteLawyerLicenseInfo";
var UpdateLawyersOthersInfoAPI = apiUrl + "LawFirmLookup/UpdateLawyersOthersInfo";
var UpdateLawyerEducationInfoAPI = apiUrl + "LawFirmLookup/UpdateLawyerEducationInfo";
var GetCollegeListAPI = apiUrl + "LawFirmLookup/GetCollegeList";

//Tools Expert Witness
var GetwitnessSupportdataAPI = apiUrl + "ExpertWitness/getwitnessSupportdata";
var GetSubSpceialLityAPI = apiUrl + "ExpertWitness/GetSubSpceialLity";
var GetWitnessyAPI = apiUrl + "ExpertWitness/GetSubSpceialLity";
var GetExportWitnessDetailsAPI = apiUrl + "ExpertWitness/GetExportWitnessDetails";
var getwitnessdataAPI = apiUrl + "ExpertWitness/getwitnessdata";
var GetExportWitnessMetterActivityAPI = apiUrl + "ExpertWitness/GetExportWitnessMetterActivity";
//Tools Law Firm Lookup Profile
var getLawFrmProfileInfoAPI = apiUrl + "LawFirmLookup/GetLawFrmProfileInfo";
var getLawyerInfoAPI = apiUrl + "LawFirmLookup/GetLawyerInfo";
var getLawyerPerfRating_AllAPI = apiUrl + "LawFirmLookup/GetLawyerPerfRating_All";
var getLawyerEducationInfoAPI = apiUrl + "LawFirmLookup/GetLawyerEducationInfo";
var getLawyerVPApproversAPI = apiUrl + "LawFirmLookup/GetVPApprovers";
var CheckFirmApprovalAssignmentAPI = apiUrl + "LawFirmLookup/CheckFirmApprovalAssignment";
var CheckFirmTypeForVPApprovalAPI = apiUrl + "LawFirmLookup/CheckFirmTypeForVPApproval";
var getMatterDivisionIDAPI = apiUrl + "LawFirmLookup/getMatterDivisionID";
var InsertFirmPracAreaAPI = apiUrl + "LawfirmProfile/InsertFirmPracArea";
var UpdateFirmPracAreaAPI = apiUrl + "LawfirmProfile/UpdateFirmPracArea";

var getLawyerLicenseInfoAPI = apiUrl + "LawFirmLookup/GetLawyerLicenseInfo";
var getLawyerPracticeAreaInfoAPI = apiUrl + "LawFirmLookup/GetLawyerPracticeAreaInfo";
var getLawyerOtherInfoAPI = apiUrl + "LawFirmLookup/GetLawyerOtherInfo";
var getLawyerApprovedRateAPI = apiUrl + "LawFirmLookup/GetLawyerApprovedRate";
var DeleteClientRefrenceContactAPI = apiUrl + "LawFirmLookup/DeleteClientRefrenceContact";
var AddClientRefrenceContactAPI = apiUrl + "LawFirmLookup/AddClientRefrenceContact";
var GetClientRefrencetypesOfWorksAPI = apiUrl + "LawFirmLookup/GetClientRefrencetypesOfWorks";
var deleteLawyerPracticeAreaAPI = apiUrl + "LawFirmLookup/DeleteLawyerPracticeArea";
var insertLawyerPracAreasAPI = apiUrl + "LawFirmLookup/InsertLawyerPracAreas";
var updateLawyerPracAreasAPI = apiUrl + "LawFirmLookup/UpdateLawyerPracAreas";
var getFirmPracticeAreaAPI = apiUrl + "LawFirmLookup/GetFirmPracticeArea";
var getFirmProfCategoriesAPI = apiUrl + "LawFirmLookup/GetFirmProfCategories";
var getCompositeRateAPI = apiUrl + "LawFirmLookup/GetCompositeRate";
var getTKRatesAPI = apiUrl + "LawFirmLookup/GetTKRates";
var getFirmOfficesAPI = apiUrl + "LawFirmLookup/GetFirmOffices";
var getTKCompositeRateAPI = apiUrl + "LawFirmLookup/GetTKCompositeRate";
var getTKDetailByOfficeAPI = apiUrl + "LawFirmLookup/GetTKDetailByOffice";

var UpdateFirmProfCatsAPI = apiUrl + "LawFirmLookup/UpdateFirmProfCats";
var deleteFirmPracAreaAPI = apiUrl + "LawFirmLookup/deleteFirmPracArea";
var updateFirmOfficeAPI = apiUrl + "LawFirmLookup/UpdateFirmOffice"


// Claims Department Evaluation 
var getLaLocaleAPI = apiUrl + "ClaimDepartment/GetLaLocale";
var getBudgetDataAPI = apiUrl + "ClaimDepartment/GetBudgetData";
var getDispositionCodesAPI = apiUrl + "ClaimDepartment/GetDispositionCodes";
var getRecommendedDispositionsAPI = apiUrl + "ClaimDepartment/GetRecommendedDispositions";
var createDocumentVersionAPI = apiUrl + "ClaimDepartment/CreateDocumentVersion";
var InsertDocumentHistoryAPI = apiUrl + "ClaimDepartment/InsertDocumentHistory";
var updateRecommendedDispAPI = apiUrl + "ClaimDepartment/UpdateRecommendedDisp";
var updateDocumentStatusAPI = apiUrl + "ClaimDepartment/UpdateDocumentStatus";
var getClaimantReservesAPI = apiUrl + "ClaimDepartment/GetClaimantReserves";
var isParentCompanySocietyAPI = apiUrl + "ClaimDepartment/IsParentCompanySociety";
var insertUpdateClaimDollarsAPI = apiUrl + "ClaimDepartment/InsertUpdateClaimDollars"

//Update Matter Status API
var updateMatterStatusAPI = apiUrl + "matter/updatematterstatus";

var getCarrierCustomerIndAPI = apiUrl + "matter/GetCarrierCustomerInd";
var checkIfReserveValidationAppliedforMatterAPI = apiUrl + "matter/CheckIfReserveValidationAppliedforMatter";

//Reopen Closed Matter API
var reopenClosedMatterAPI = apiUrl + "matter/reopenclosedmatter";

//Clone Matter API
var cloneMatterAPI = apiUrl + "matter/CloneMatter";
var CheckMatterAlreadyExistAPI = apiUrl + "matter/checkmatternameexist";
var CopyDocsToClonedMatter = apiUrl + "matter/CopyDocsToClonedMatter";
var GetClonedMattersList = apiUrl + "matter/GetClonedMattersList";

//Reports
var updateReportDocDetail = apiUrl + "report/updatedocdetail";
var getReportViewAPI = apiUrl + "report/getreportview";
var getReportLatestDocInfoAPI = apiUrl + "report/getreportlatestdocinfo";
var getReportCreateNewDocVersionAPI = apiUrl + "report/getreportnewdocversion";
var submitDocumentAPI = apiUrl + "report/submitdocument";
var getDocEditStatusAPI = apiUrl + "report/getDocEditStatus";
var openICARDocument = apiUrl + "report/openICARDocument";
var UpdateICARDocumentDetails = apiUrl + "report/UpdateICARDocumentDetails";
var upLoadDocument = apiUrl + "report/UploadICARFiles";
var docIndicatorFromDocHistory = apiUrl + "report/docIndicatorFromDocHistory";
var getdocmandetails = apiUrl + "report/getdocmandetails";
var getDocTypeDescriptionAPI = apiUrl + "report/GetDocTypeDescription";
var getSharePercentHistoryAPI = apiUrl + "matter/getSharePercentHistory";
var updateOccforSharePctAPI = apiUrl + "matter/UpdateOccforSharePct";
var getSharePctByMatterId = apiUrl + "matter/GetSharePercentByMatterId";

var openDocumentAPI = apiUrl + "report/openDocument";
var uploadFilesAPI = apiUrl + "report/UploadFiles";
var UpdateDocumentDetailsAPI = apiUrl + "report/UpdateICARDocumentDetails";

//Assign Matter to Law Firm
var getmatterandOccuranceAPI = apiUrl + "matter/getmatterandOccurance";
var getEmployeesDetailsAPI = apiUrl + "matter/getEmployeesDetails";
var getClaimantAPI = apiUrl + "matter/getClaimant";
var getMatterClaimantsAPI = apiUrl + "matter/getMatterClaimants";
var getAssignLetterVenueInfoAPI = apiUrl + "matter/getAssignLetterVenueInfo";
var getMatterCacheItemsUsingAPI = apiUrl + "matter/getMatterCacheItemsUsing";
var UpdateMatterFirmStatusDateAPI = apiUrl + "matter/UpdateMatterFirmStatusDate";
var getSendMailIndByEmailTypeCodeAPI = apiUrl + "matter/getSendMailIndByEmailTypeCode";
var getTimekeepersAPI = apiUrl + "matter/getTimekeepers";
var UpdateStaffingLeadAttorneyAPI = apiUrl + "matter/UpdateStaffingLeadAttorney";
var sendemailAPI = apiUrl + "matter/sendemail";
var GetEmailAddressesAPI = apiUrl + "matter/GetEmailAddresses";
var GenerateEmailMessageAPI = apiUrl + "matter/GenerateEmailMessage";
var SendMailForAssignMatterAPI = apiUrl + "matter/SendMailForAssignMatter";
var GetMatterAPI = apiUrl + "timekeeper/GetMatter";
var CreateBudgetAutoApproval = apiUrl + "matter/CreateBudgetAutoApproval";
var SendMailForAutoApproval = apiUrl + "matter/SendMailForAutoApproval";

//Settlement Status API
var getsettlementstatusdetailsAPI = apiUrl + "settlementstatus/getsettlementstatusdetails";
var getsettlementstatusgridAPI = apiUrl + "settlementstatus/getsettlementstatusgriddetails";
var insertsettlementstatusAPI = apiUrl + "settlementstatus/insertcmsettlementstatus";
var updatesettlementstatusAPI = apiUrl + "settlementstatus/updatecmsettlementstatus";
var deletesettlementstatusAPI = apiUrl + "settlementstatus/deletecmsettlementstatus";

//Staffing API
var getlfstaffingdetailsAPI = apiUrl + "staffing/getlfstaffingdetails";
var getdivstaffingdetailsAPI = apiUrl + "staffing/getdivstaffingdetails";
var getstaffingscreencustomisationAPI = apiUrl + "staffing/getstaffingscreencustomisation"
var addstaffmemberAPI = apiUrl + "staffing/addstaffmember";
var removestaffmemberAPI = apiUrl + "staffing/removestaffmember";
var updatesubmissionstatusAPI = apiUrl + "staffing/updatesubmissionstatus";
var savestaffingdetailsAPI = apiUrl + "staffing/savestaffingdetails";
var updateleadattorneyAPI = apiUrl + "staffing/updateleadattorney";
var addnewversionAPI = apiUrl + "staffing/addnewversion";
var atleastonependingAPI = apiUrl + "staffing/atleastonepending";

//Claimant Split
var getClaimantSplitAPI = apiUrl + "claimsplit/getmatterclaimantsdata";
var getClaimantAPI1 = apiUrl + "matter/getclaimants";
var searchClaimantAPI = apiUrl + "claimsplit/searchclaimants";
var saveClaimantAPI = apiUrl + "claimsplit/saveclaimants";
var addClaimantsAPI = apiUrl + "claimsplit/addclaimants"; //LSS-7082

//Budget
var BudgetDetail = apiUrl + "matter/getBudgetDetail";
var BudgetSubmittedDetail = apiUrl + "matter/getBudgetSubmittedDetail";
var BudgetSave = apiUrl + "matter/saveBudget";
var BudgetPrint = apiUrl + "matter/printBudget";
var getbudgetdataAPI = apiUrl + "matter/getbudgetdata";
var getbudgetinvoicetotalAPI = apiUrl + "matter/getbudgetinvoicetotal";
var getbudgetStatusAndVerNbrAPI = apiUrl + "matter/getbudgetstatusandvernbr"; /* LSS - 12812*/
var getbudgetnewVersion = apiUrl + "matter/getbudgetnewVersion";
var insertTaskDetail = apiUrl + "matter/insertTaskDetail";
var deleteTaskDetail = apiUrl + "matter/deleteTaskDetail";
var getTaskDetailData = apiUrl + "matter/getbudgettaskdata";
var saveBudgettaskDetail = apiUrl + "matter/saveBudgettaskdetail";
var saveBudgetExptaskDetail = apiUrl + "matter/saveBudgetExptaskdetail";
var getBudgetTaskDetail = apiUrl + "matter/gettaskdetail";
var getNotificationData = apiUrl + "matter/getNotificationDetail";
var updateBudgetNotificationData = apiUrl + "matter/updateBudgetThreshold";
var getNotificationDataDiv = apiUrl + "matter/getNotificationDetailDiv";
var updateBudgetNotificationDataDiv = apiUrl + "matter/updateBudgetThresholdDiv";
var getNotificationDataDivByCompany = apiUrl + "matter/getNotificationDetailDivByCompany";
var updateBudgetNotificationDataDivByCompany = apiUrl + "matter/updateBudgetThresholdDivByCompany";
var companyBudgetOnlyExists = apiUrl + "matter/companyBudgetOnlyExists";
var GetGlobalBudgetApprovalInd = apiUrl + "matter/GetGlobalBudgetApprovalInd";
var GetEvaluationFactorsAPI = apiUrl + "matter/GetEvaluationFactors";
var GetEvaluationFactorAPI = apiUrl + "matter/GetEvaluationFactor";
var SendBudgetEmailAPI = apiUrl + "matter/SendBudgetEmail";
var GetBudgetTypesAPI = apiUrl + "matter/GetBudgetTypes";

//ClaimList API
var getClaimListAPI = apiUrl + "claimlist/getclaimlist";
var deleteClaimAPI = apiUrl + "claimlist/deleteclaiminfo";

//Invoice/Appeal

var getAppealLineitemAPI = apiUrl + "invoice/getappeallineitem";
var uploadAppealDocument = apiUrl + "invoice/UploadAppealDocument";
var getAppealDocuments = apiUrl + "invoice/getappealDocument";
var deleteAppealDocument = apiUrl + "invoice/deleteappealDocument";
var appealdownloaddocument = apiUrl + "invoice/fileDownload";
var releaseAppealInvoice = apiUrl + "invoice/ReleaseAppealInvoice";
var appealDefaultcomment = apiUrl + "invoice/AppealComment";
var insertAppealComment = apiUrl + "invoice/InsertAppealComment";
var updateAppealComment = apiUrl + "invoice/UpdateAppealComment";
var checkAppealEmailInd = apiUrl + "invoice/SendAppealNotificationEmailInd";
var sendAppealEmailNotification = apiUrl + "invoice/SendCompleteLawFirmAppealEmail";
var completeAppealwithoutEmail = apiUrl + "invoice/SetMilestoneforCompleteProcess";
var GetAppealEmailAddressAPI = apiUrl + "invoice/GetAppealEmailAddress";

//Response Line Items

var getResponseLineitemAPI = apiUrl + "invoice/getresponselineitem";
var releaseResponseInvoice = apiUrl + "invoice/ReleaseResponseInvoice";
var responseDefaultComment = apiUrl + "invoice/ResponseComment";
var getNotificationLetterDataAPI = apiUrl + "invoice/getNotificationLetterData";
var sendResponseEmailAPI = apiUrl + "invoice/SendResponseNotificationEmail";
var insertResponseComment = apiUrl + "invoice/InsertResponseComment"
var uploadResponseDocumentAPI = apiUrl + "invoice/UploadResponseDocument"
var getLFResponseDocumentAPI = apiUrl + "invoice/getLFResponseDocument"
var ReleaseLockedInvoiceAPI = apiUrl + "invoice/ReleaseLockedInvoice"

//Invoice Finalization

var getinvoicelistAPI = apiUrl + "invoice/getinvoicelist";
var getinvoiceappealreviewAPI = apiUrl + "invoice/getinvoiceappealreviewlist";
var getinvoicesupportdataAPI = apiUrl + "invoice/getinvoicesupportdata"
var LoadInvoiceRecapLetterAPI = apiUrl + "invoice/loadinvoicerecapletter";
var UpdateInvoiceFinAPI = apiUrl + "invoice/updateinvoicefin";
var CompleteInvoiceFinAPI = apiUrl + "invoice/completeinvoicefin";
var CheckInActiveFirm = apiUrl + "invoice/checkinactivefirm";
var AssignInvoiceAuditorsAPI = apiUrl + "invoice/assigninvoiceauditors"
var UnAssignInvoiceAuditorsAPI = apiUrl + "invoice/unassigninvoiceauditors"
var getresetinvoicephasesAPI = apiUrl + "invoice/getresetinvoicephases"
var resetmilestoneAPI = apiUrl + "invoice/resetmilestone"
var CompleteInvoiceFinWithRecapAPI = apiUrl + "invoice/completeinvoicefinwithrecap";
var SendEmailBatchForFinAPI = apiUrl + "invoice/sendemailbatchforfin";
var GetRecapFileLocationAPI = apiUrl + "invoice/getrecapfilelocation";
var RecapSentBulkAPI = apiUrl + "invoice/recapsentbulk";
var UpdatereconsiderAPI = apiUrl + "invoice/updatereconsider";
var GetRecapWnotesFileLocationAPI = apiUrl + "invoice/getrecapwnotesfilelocation";
var GetNotificationFileLocationAPI = apiUrl + "invoice/getnotificationfilelocation";
var sendEmailAndCompleteInvoiceFinAPI = apiUrl + "invoice/sendemailandcompleteinvoicefin";

var PreviewInvReportAPI = apiUrl + "invoice/getPreviewInvReporData";
var PreviewInvReportHTMLAPI = apiUrl + "invoice/getPreviewInvReporDataHTML";
var getInvRecapReconTextArea = apiUrl + "invoice/getEmailTextforRecap";
var CheckforReceiptAttachedAPI = apiUrl + "invoice/checkforAttachReceipts";
var updateInvoiceMilestoneApiIRE = apiUrl + "invoice/updateInvoiceMilestoneApiIRE";
var checkInvoicePushForClientAPI = apiUrl + "invoice/checkInvoicePushForClient";
var PreliminaryInvoiceReconLetterRCOAPI = apiUrl + "invoice/getPreliminaryInvoiceReconLetterRCO";
var fetchInvoiceRecapAddressDetailsAPI = apiUrl + "invoice/fetchInvoiceRecapAddressDetails";
var updateLineItemReviewInd = apiUrl + "invoice/updateLineItemReviewInd";
var CheckValidReconAmount = apiUrl + "invoice/CheckReconAmount";

//Help Documents
var videoAboutLSS = "http://api2.twistage.com/videos/ac6e37c9b376c/play";
var linkContactUs = "http://www.csc.com/contact_us/flxwd/93606-contact_client_support";
var linkManual = "http://www.csc.com/insurance?ref=nmn";
var linkTraining = "http://www.csc.com/legal_solutions/offerings/11220/72125-legal_solutions_suite_billing_management_reporting";

// Budget By company
var BudgetByCompanyDetail = apiUrl + "matter/getbudgetbycompanydata";
var BudgetByCompanySave = apiUrl + "matter/SaveBudgetByCompany";
var BudgetByCompanyPrint = apiUrl + "matter/printBudgetByCompany";
var CreateNewBudgetByCompany = apiUrl + "matter/CreateNewBudgetByCompany";
var ClearBudgetByCompanyData = apiUrl + "matter/ClearBudgetByCompanyData";
var GetBudgetApprovalStatusAPI = apiUrl + "matter/GetBudgetApprovalStatus";
var getbudgetbyCompanydataAPI = apiUrl + "matter/GetBudgetCompanyData";
var CheckCompanyBudgetExceedsForMatterAPI = apiUrl + "matter/CheckCompanyBudgetExceedsForMatter";

//Invoice Home
var getInvoiceSummaryDataAPI = apiUrl + "invoice/divisionhome";
var getInvoiceFirmSummaryDataAPI = apiUrl + "invoice/lawfirmhome";
var getInvoiceFilterDateRangesAPI = apiUrl + "invoice/getinvoicefilterdateranges";
var IsParentCompanyPharmacistAPI = apiUrl + "invoice/IsParentCompanyPharmacist";
var getInvoiceLineItemsDataAPI = apiUrl + "invoice/GetInvoiceLineItemsData";


// Invoice Phases
var getPrelimReportDataAPI = apiUrl + "invoice/getPrelimReportData";
var SendPreliminaryReportAPI = apiUrl + "invoice/SendPreliminaryReport";
var getInvoiceSummaryReportDataAPI = apiUrl + "invoice/getInvoiceSummaryReportData";
var getTimekeeperSummaryReportDataAPI = apiUrl + "invoice/getTimekeeperSummaryReportData";
var getMatterDataSummaryReportDataAPI = apiUrl + "invoice/getMatterDataSummaryReportData"
var getNotificationLetterReportDataAPI = apiUrl + "invoice/getNotificationLetterReportData";
var getNotificationLetterForInvoiceHomeAPI = apiUrl + "invoice/getNotificationLetterForInvoiceHome";

var insertMatterSummaryOptionsAPI = apiUrl + "systemoption/insertMatterSummaryOptions";
var getTrackSummaryReportDataAPI = apiUrl + "invoice/getTrackSummaryReportData"
var getReconsiderationLetterEmailDataAPI = apiUrl + "invoice/getReconsiderationLetterEmailData";

//Track Code
var getTrackCodeAPI = apiUrl + "invoice/gettrackcodes";
var getGlobalTrackCodeAPI = apiUrl + "invoice/getGlobalTrackCodes";
var insertGlobalTrackCodeAPI = apiUrl + "invoice/insertNewTrackCd";
var updateGlobalTrackCodeAPI = apiUrl + "invoice/updateTrackCdDesc";
var applyTrackCode = apiUrl + "invoice/applyTrackCd";

//TK History
var getTimeKeeperHistoryAPI = apiUrl + "invoice/gettimekeeperhistory";
var getTimeKeeperCategoryCodes = apiUrl + "invoice/gettimekeepercategorycodes";
var updateTimeKeeper = apiUrl + "invoice/updatetimekeeper";
var getApprovalInd = apiUrl + "invoice/getApprovalInd";

//Global Updates API
var getFeeExpenseTotalsAPI = apiUrl + "invoice/getfeeexpensedetails";
var saveLIGlobalUpdateDetailsAPI = apiUrl + "invoice/saveliglobalupdatedetails";

//Complete Process API
var splitInvoiceIdsForQAreview = apiUrl + "invoice/splitInvoiceIdsForQAreview";
var getCurrentMilestoneAPI = apiUrl + "invoice/getCurrentMilestone";
var GetApprovalProcessIndAPI = apiUrl + "invoice/getapprovalprocessind";
var GetApprovalAmountInfoAPI = apiUrl + "invoice/getapprovalamountinfo";
var CompleteAndSetMilestoneAPI = apiUrl + "invoice/completeandsetmilestone";
var getInvFRAmntandMailAPI = apiUrl + "invoice/getInvFRAmntandMailId";
var BatchApprovalInsertEmailDataAPI = apiUrl + "invoice/BatchApprovalInsertEmailData";
var CheckForRequiredNLCommentsAPI = apiUrl + "invoice/checkForRequiredNLComments";
var GetDefaultLetterFormatAPI = apiUrl + "invoice/getDefaultLetterFormat";
var getInvoicesUsingListAPI = apiUrl + "invoice/getInvoicesUsingList";
var buildNavigationListAPI = apiUrl + "invoice/buildNavigationList";
var GetFRCombinationAPI = apiUrl + "invoice/GetFRCombination";
var CheckApprovalProcessForInvoiceAPI = apiUrl + "invoice/checkapprovalprocessforinvoice";
var ApproveAssignedInvoiceAPI = apiUrl + "invoice/approveassignedinvoice";
var UpdateFirmResponseDateAPI = apiUrl + "invoice/updatefirmresponsedate";
var CheckforPromptPayDiscountAPI = apiUrl + "invoice/checkforpromptpaydiscount";
var GetDoNotShowMessageAPI = apiUrl + "invoice/getdonotshowmessage";
var SaveDoNotShowMessageAPI = apiUrl + "invoice/savedonotshowmessage";
var UpdateInvoiceDiscountPCTAPI = apiUrl + "invoice/updateinvoicediscountpct";
var SetCurrentMilestoneAPVAPI = apiUrl + "invoice/setcurrentmilestoneapv";
var SetNextMilestoneAPI = apiUrl + "invoice/setnextmilestone";
var SetCurrentMilestoneAPI = apiUrl + "invoice/setcurrentmilestone";
var GetClaimSupManagerEmailAddAPI = apiUrl + "invoice/getclaimsupmanageremailadd";
var checkInvoicesAmountsForCompleteAPI = apiUrl + "invoice/checkInvoicesAmountsForComplete";
var getAllClaimRep = apiUrl + "Admin/getAllClaimRep"    //LSS-5507

//Exception Notes API
var getExceptionNotesAPI = apiUrl + "invoice/getexceptionnotes";
var updateExceptionNotesAPI = apiUrl + "invoice/updateexceptionnotes";
var getExceptionNotesStatusAPI = apiUrl + "invoice/getexceptionnotesstatus";
var checkExceptionNotesStatusAPI = apiUrl + "invoice/checkExceptionNotesStatusForInvoices";

//Panel Line items
var getPanelLineItemDetails = apiUrl + "invoice/getinvpanellineitemdetails";
var GetPanelLineItemHistory = apiUrl + "invoice/getpanellineitemhistory";
var getOneLineItemAPI = apiUrl + "invoice/GetOneLineItem";
var updateLineItems = apiUrl + "invoice/updatelineitems_rateunits";
var updateLineItems_RCO = apiUrl + "invoice/updatelineitems_rateunits_rco";
var getInvoiceListMatterAPI = apiUrl + "invoice/getallinvoicesforthematter";
var checkForLIGlobalExclusionAPI = apiUrl + "invoice/checkForLIGlobalExclusion";
var saveGlobalExcludeLineItemsAPI = apiUrl + "invoice/SaveGlobalExcludeLineItems";

var GetApproverAndReviewerEmailIDAPI = apiUrl + "invoice/GetApproverAndReviewerEmailID";
var updateLineItemsAPI = apiUrl + "invoice/UpdateLineItems";
var updateUnblokLineItemsAPI = apiUrl + "invoice/UpdateUnblokLineItems";
var GetAllReconAppealCommentsAPI = apiUrl + "invoice/getallreconappealcomments";
var GetNotesAPI = apiUrl + "invoice/getnotes";
var GetNotesRcoAPI = apiUrl + "invoice/getnotesrco";
var updateInvoiceNotesAPI = apiUrl + "matter/updateinvoicenotes";
var GetNoticeLetterCommentsAPI = apiUrl + "invoice/getnotificationletter";
var SetQAReviewMilestoneAPI = apiUrl + "invoice/SetQAReviewMilestone";
var GetFlagsFromApprovalChainAPI = apiUrl + "invoice/GetFlagsFromApprovalChain";
var UpdateNotificationLetterCommentAPI = apiUrl + "invoice/updatenotificationlettercomment";
var GetNotificationLetterCommentAPI = apiUrl + "invoice/getnotificationlettercomment";
var InsertNotificationLetterCommentAPI = apiUrl + "invoice/insertnotificationlettercomment";
var InsertNoticeLetterCommentAPI = apiUrl + "invoice/InsertNoticeLetterComment";

var getComplianceCodesAPI = apiUrl + "invoice/GetComplianceCodes";
var getComplianceCodesForViewAPI = apiUrl + "invoice/GetComplianceCodesForView";
var UpdatePanelineitemInfoAPI = apiUrl + "invoice/updatelineiteminfo";
var UpdatePanelineitemInfoForCCTCAPI = apiUrl + "invoice/updatelineiteminfoForCCTC";
var getPanelLineItemConfigAPI = apiUrl + "invoice/getpanellineitemconfigs";
var getInvoiceSortCriteriaAPI = apiUrl + "invoice/getinvoicesortcriteria";
var insertInvoiceSortCriteriaAPI = apiUrl + "invoice/Insertinvoicesortcriteria";
var insertInvoiceColOrderCriteriaAPI = apiUrl + "invoice/InsertInvoiceColOrderCriteria";
var GetResponseLetterCommentAPI = apiUrl + "invoice/getresponselettercomment";
var GetRefusalCommentAPI = apiUrl + "invoice/getrefusalcomment";
var DeletePanelineitemInfoAPI = apiUrl + "invoice/deletelineiteminfo";
var GetOriginalInvoiceDetailsAPI = apiUrl + "invoice/getinvoicedetails";

var getSortCriteriaForPanelAsXmlAPI = apiUrl + "invoice/getSortCriteriaForPanelAsXml";
var saveConfigChoicesAPI = apiUrl + "invoice/saveConfigChoices";
var saveLIConfigDataAPI = apiUrl + "invoice/saveLIConfigData";

var getInvoiceSearchSortCriteriaAPI = apiUrl + "invoicesearch/getinvoicesearchsortcriteria";

var getPanelLineItemDataExchangeInd = apiUrl + "invoice/getpanellineitemDataexchangeInd";
var getExpenseReserveDx = apiUrl + "invoice/getpanellineitemDataexchangeExpenseReserve";
var GetInvoicesAmountsDx = apiUrl + "invoice/GetInvoicesAmountsDX";
var getExceptionNotesStatusForInvoiceAPI = apiUrl + "invoice/getExceptionNotesStatusForInvoice";
var getNotifLetterDocFileDetailIdAPI = apiUrl + "invoice/getNotifLetterDocFileDetailId";

//Letter Format
var getAssignAcceptDeclineVerbiageAPI = apiUrl + "MatterManagementLetter/getAssignAcceptDeclineVerbiage";
var EditMatterAssignAcceptDeclineAPI = apiUrl + "MatterManagementLetter/EditMatterAssignAcceptDecline";
var getAllAssignLettersAPI = apiUrl + "MatterManagementLetter/getAllAssignLetters";
var getApprovalPhraseDataAPI = apiUrl + "Admin/getApprovalPhrase";
var updateApprovalPhraseDataAPI = apiUrl + "Admin/updateApprovalPhrase";
var getAssignLetterVerbiageAPI = apiUrl + "MatterManagementLetter/getAssignLetterVerbiage";
var EditAssgnLetterVariationAPI = apiUrl + "MatterManagementLetter/EditAssgnLetterVariation";
var EditMatterManagerAssgnLetterAPI = apiUrl + "MatterManagementLetter/EditMatterManagerAssgnLetter";
var getExtAddrsAPI = apiUrl + "Admin/getExtAddrs";
var updateExtAddrAPI = apiUrl + "Admin/updateExtAddr";
var deleteExtAddrRecordAPI = apiUrl + "Admin/deleteExtAddrRecord";
var getCountries = apiUrl + "Admin/getExternalAddCountries";
var getStates = apiUrl + "Admin/getExternalAddStates";
var insertExternalAddress = apiUrl + "Admin/insertExtAddr";
var getdivisionandLob = apiUrl + "letterformat/getDivisionandLob";
var deleteDivLOBFormat = apiUrl + "Admin/deleteDivLOBFormat";
var insertInvoiceRecapFormatAPI = apiUrl + "Admin/insertInvoiceRecapFormat";
var updateInvoiceRecapFormatAPI = apiUrl + "Admin/updateInvoiceRecapFormat";
var getInvoiceRecapFormatDataAPI = apiUrl + "Admin/getInvoiceRecapFormatData";

//Letter Format Common
var getLetterFormatDivisionDataAPI = apiUrl + "letterformat/getDivisions";
var getLetterFormaLOBDataAPI = apiUrl + "letterformat/getDivisionLOBs";
var deleteApprovalPhraseAPI = apiUrl + "Admin/deleteApprovalPhrase";
var insertApprovalPhraseAPI = apiUrl + "Admin/insertApprovalPhrase";

var getDivisionsAPI = apiUrl + "MatterManagementLetter/getDivisions";
var getLineofBusinessCodesAPI = apiUrl + "MatterManagementLetter/getLineofBusinessCodes";
var getLetterTypesAPI = apiUrl + "MatterManagementLetter/getLetterTypes";
var getCMFirmAssignLetterElementsDataAllAPI = apiUrl + "MatterManagementLetter/GetCMFirmAssignLetterElementsDataAll";
var insertUpdateCMFirmAssignLetterElementsAPI = apiUrl + "MatterManagementLetter/InsertUpdateCMFirmAssignLetterElements";
var GetAttorneyTypesAPI = apiUrl + "MatterManagementLetter/GetAttorneyTypes";

//System Options
var getSystemOptionlinks = apiUrl + "Admin/getSystemOptionslinks";
var getUserGroupOptionsAPI = apiUrl + "systemoption/getUserGroupOptions";
var getUserGroupCodesAPI = apiUrl + "systemoption/getUserGroupCodes";
var updateUserGroupOptionsAPI = apiUrl + "systemoption/updateUserGroupOptions";
var insertUserGroupOptionsAPI = apiUrl + "systemoption/insertUserGroupOptions";
var deleteUserGroupOptionsAPI = apiUrl + "systemoption/deleteUserGroupOptions";
var getAttorneyRatingFactorAPI = apiUrl + "systemoption/getAttorneyRatingFactor";
var updateAttorneyRatingFactorAPI = apiUrl + "systemoption/updateAttorneyRatingFactor";
//var updateAttorneyRatingFactorScaleAPI = apiUrl + "systemoption/updateAttorneyRatingFactorScale";
var insertAttorneyRatingFactorAPI = apiUrl + "systemoption/insertAttorneyRatingFactor";
var deleteAttorneyRatingFactorAPI = apiUrl + "systemoption/deleteAttorneyRatingFactor";
var getDocProcessingOptionsAPI = apiUrl + "systemoption/GetDocProcessingOptions";
var InsertDocOptionsAPI = apiUrl + "systemoption/InsertDocOptions";
var UpdateDocOptionsAPI = apiUrl + "systemoption/UpdateDocOptions";
var DeleteDocOptionsAPI = apiUrl + "systemoption/DeleteDocOptions";
var getHeaderFieldsDataAPI = apiUrl + "systemoption/GetHeaderFieldsData";
var InsertHeaderFieldAPI = apiUrl + "systemoption/InsertHeaderField";
var UpdateHeaderFieldAPI = apiUrl + "systemoption/UpdateHeaderField";
var DeleteHeaderFieldAPI = apiUrl + "systemoption/DeleteHeaderField";
var getLOBDivisionAPI = apiUrl + "systemoption/getLOBDivisionAPI";
var getCaseTypesAPI = apiUrl + "systemoption/getCaseTypesAPI";

//Banner Options
var getBannerOptionsAPI = apiUrl + "admin/getBannerOptions";
var UpdateBannerOptionsAPI = apiUrl + "admin/UpdateBannerOptions";
var DownloadBannerFileAPI = apiUrl + "admin/Banner/fileDownload";

var getAddressVerifyConfigurationAPI = apiUrl + "systemoption/getAddressVerifyConfiguration";
var logAddressVerifyRequestAPI = apiUrl + "systemoption/logAddressVerifyRequest";
var getAddressVerifyAPIProvidersAPI = apiUrl + "systemoption/getAddressVerifyAPIProviders";
var updateAddressVerifyAPIProvidersAPI = apiUrl + "systemoption/updateAddressVerifyAPIProviders";
var insertAddressVerifyAPIProvidersAPI = apiUrl + "systemoption/insertAddressVerifyAPIProviders";
var deleteAddressVerifyAPIProvidersAPI = apiUrl + "systemoption/deleteAddressVerifyAPIProviders";
var getAddressVerifyAPIConfigAPI = apiUrl + "systemoption/getAddressVerifyAPIConfig";
var updateAddressVerifyAPIConfigAPI = apiUrl + "systemoption/updateAddressVerifyAPIConfig";
var insertAddressVerifyAPIConfigAPI = apiUrl + "systemoption/insertAddressVerifyAPIConfig";
var deleteAddressVerifyAPIConfigAPI = apiUrl + "systemoption/deleteAddressVerifyAPIConfig";
var getAddressVerifyResultCodeAPI = apiUrl + "systemoption/getAddressVerifyResultCode";
var getProviderResultCodeAPI = apiUrl + "systemoption/getProviderResultCode";
var updateAddressVerifyResultCodeAPI = apiUrl + "systemoption/updateAddressVerifyResultCode";
var insertAddressVerifyResultCodeAPI = apiUrl + "systemoption/insertAddressVerifyResultCode";
var deleteAddressVerifyResultCodeAPI = apiUrl + "systemoption/deleteAddressVerifyResultCode";

//System Options - Attorney Rating factor scale 
var getAttorneyRatingFactorScaleAPI = apiUrl + "sysoption/getAttorneyRatingFactorScale";
var updateAttorneyRatingFactorScale2API = apiUrl + "sysoption/updateAttorneyRatingFactorScale2";
var insertAttorneyRatingFactorScaleAPI = apiUrl + "sysoption/insertAttorneyRatingFactorScale";
var deleteAttorneyRatingFactorScaleAPI = apiUrl + "sysoption/deleteAttorneyRatingFactorScale";

//LSS-13323: System Options >> Law Firm LMM Configuration
var InsertMatterProcessingLawFirmConfigAPI = apiUrl + "SystemOption/InsertMatterProcessingLawFirmConfig";
var SelectMatterProcessingOptionsLawFirmAPI = apiUrl + "SystemOption/SelectMatterProcessingOptionsLawFirm";
var GetMatterProcessingOptionsLawFirmConfigAPI = apiUrl + "SystemOption/GetMatterProcessingOptionsLawFirmConfig";
var UpdateMatterProcessingLawFirmConfigAPI = apiUrl + "SystemOption/UpdateMatterProcessingLawFirmConfig";
var DeleteMatterProcessingLawFirmConfigAPI = apiUrl + "SystemOption/DeleteMatterProcessingLawFirmConfig";
var IsDuplicateMatterProcessingLawFirmConfigAPI = apiUrl + "SystemOption/IsDuplicateMatterProcessingLawFirmConfig";
//
var getMatterProcessingOptionsAPI = apiUrl + "systemoption/getMatterProcessingOptions";
var updateMatterOptionsAPI = apiUrl + "systemoption/updateMatterOptions";
var insertMatterOptionsAPI = apiUrl + "systemoption/insertMatterOptions";
var checkDuplicateMatterOptionsAPI = apiUrl + "systemoption/checkDuplicateMatterOptions";
var deleteMatterOptionsAPI = apiUrl + "systemoption/deleteMatterOptions";
var getintakeprocessingoptions = apiUrl + "Admin/getIntakeProcessingOptions";
var updateintakeProcessingOptions = apiUrl + "Admin/updateintakeProcessingOptions";
var getalllobcodes = apiUrl + "Admin/getalllobcodes";
var getalldivision = apiUrl + "Admin/getalldivision";
var getlobdata = apiUrl + "Admin/getlobdata";
var adddivlobs = apiUrl + "Admin/adddivlobs";
var deletedivlOb = apiUrl + "Admin/deletedivlOb";
var multipledeletedivlob = apiUrl + "Admin/multipledeletedivlob";
var gettypeofpracticearea = apiUrl + "Admin/gettypeofpracticearea";
var getdivipracticeareadata = apiUrl + "Admin/getdivipracticeareadata";
var adddivpracticeareas = apiUrl + "Admin/adddivpracticeareas";
var deleteivpracticeareas = apiUrl + "Admin/deleteivpracticeareas";
var multideletepracarea = apiUrl + "Admin/multideletepracarea";
var getspecialfactorcodedata = apiUrl + "Admin/getspecialfactorcodedata";
var updateevalspecialfactorcode = apiUrl + "Admin/updateevalspecialfactorcode";
var insertevalspecialfactorcode = apiUrl + "Admin/insertevalspecialfactorcode";
var deleteevalspecialfactorcode = apiUrl + "Admin/deleteevalspecialfactorcode";
var getempfiltercriteriadataAPI = apiUrl + "Admin/getempfiltercriteriadata";
var deletefiltersortcriteriaAPI = apiUrl + "Admin/deletefiltersortcriteria";

var getEventTypeGridData = apiUrl + "Admin/getEventTypeHomeData";
var insertEventType = apiUrl + "Admin/insertEventType";
var updateEventType = apiUrl + "Admin/updateEventType";
var deleteEventType = apiUrl + "Admin/deleteEventType";
var getParentCompanyOptions = apiUrl + "Admin/getParentCo";
var updateParentCompanyOptions = apiUrl + "Admin/updateParentCo";
var getEventType = apiUrl + "Admin/getEventType";
var insertEventTypeDependency = apiUrl + "Admin/insertEventTypeDependency";
var updateEventTypeDependency = apiUrl + "Admin/updateEventTypeDependency";
var DeleteEventTypeDependency = apiUrl + "Admin/DeleteEventTypeDependency";
var getEventTypeDependency = apiUrl + "Admin/GetEventTypeDependency";

var getEmailTypes = apiUrl + "Admin/getEmailTypesData";
var insertEmailTypes = apiUrl + "Admin/insertEmailType";
var updateEmailTypes = apiUrl + "Admin/updateEmailType";
var deleteEmailTypes = apiUrl + "Admin/deleteEmailType";

// System processing option
var getSystemProcessingOption = apiUrl + "Admin/getSysOptions";
var getSystemProcessingOptionDivisionsAPI = apiUrl + "SystemProcessingOpt/getDivisons";
var updateSystemProcessingOptionAPI = apiUrl + "Admin/updateSystemProcessingOptions";
var InsertSystemProcessingOptionAPI = apiUrl + "Admin/insertSystemProcessingOptions";
var deleteSystemProcessingOptionAPI = apiUrl + "Admin/deleteSysOptions";
var getMatterEmailOptionsAPI = apiUrl + "Admin/getMatterEmailOptionsData";
var getMatterEmailOptionsEmailTypesDataAPI = apiUrl + "Admin/getMatterEmailOptionsEmailTypesData";
var updateMatterEmailSendOptionsAPI = apiUrl + "Admin/updateMatterEmailSendOptions";
var deleteMatterEmailOptionsAPI = apiUrl + "Admin/deleteMatterEmailSendOptions";
var insertMatterEmailOptionsAPI = apiUrl + "Admin/insertMatterEmailSendOptions";
var getPayeeEntitiesAPI = apiUrl + "Admin/getPayeeEntities";
var getPayeeCatCodesAPI = apiUrl + "Admin/getCategoryCodes";
var getPayeeSubCatCodesAPI = apiUrl + "Admin/getSubCategoryCodesonCategoryCodes";
var insertPayeeEntitiesAPI = apiUrl + "Admin/insertPayeeEntities";
var updatePayeeEntitiesAPI = apiUrl + "Admin/updatePayeeEntities";
var deletePayeeEntitiesAPI = apiUrl + "Admin/deletePayeeEntities";

// User Security Questions
var getSecurityQuestions = apiUrl + "common/secQuestions";
var postSecurityQuestions = apiUrl + "common/secQuestions";
var putSecurityQuestions = apiUrl + "common/secQuestions/{questionId}";
var getSecurityAnswers = apiUrl + "users/me/answers";
var postSecurityAnswers = apiUrl + "users/me/answers";
var getSecurityAnswersForReset = apiUrl + "login/secQuestions";

//Compliance Code Details
var getAllComplianceCodeDetailsAPI = apiUrl + "Admin/GetAllComplianceCodeDetails";
var SaveComplianceCodeDetailsAPI = apiUrl + "Admin/SaveComplianceCodeDetails";
var DeleteComplianceCodeAPI = apiUrl + "Admin/DeleteComplianceCode";
var GetCompCodeDetailsAPI = apiUrl + "Admin/GetCompCodeDetails";
var GetFilterSortMinMaxDateAPI = apiUrl + "Admin/GetFilterSortMinMaxDate";
var getCCSupportDataAPI = apiUrl + "Admin/GetCCSupportData";
var GetCompCodeGuilineDetailsAPI = apiUrl + "Admin/GetCompCodeGuidelineDetails";
var SaveCompCodeGuidelineAPI = apiUrl + "Admin/SaveCompCodeGuideline";
var DeleteCompCodeGuidelineAPI = apiUrl + "Admin/DeleteCompCodeGuideline";
var GetDivisionOfficeListsAPI = apiUrl + "Admin/GetDivisionOfficeLists";
var GetLawFirmOfficeLists = apiUrl + "Admin/GetLawFirmOfficeLists";

//Support Data Maintenance

var getAllSupportDataAPI = apiUrl + "Admin/getallsupportdata";
var insertUpdateDeleteSupportTablesAPI = apiUrl + "Admin/insertupdatedeletesupporttables";


//Support Permission Data Maintenance

var GetAllSupportPermissionDataAPI = apiUrl + "Admin/getallsupportPermissiondata";
var InsertUpdateDeleteSupportTablePermissionsAPI = apiUrl + "Admin/insertupdatedeletesupporttablepermissions";
var SupportPermissionGetUserGroupCodesAPI = apiUrl + "Admin/supportpermissiongetusergroupcodes";

//Guideline Document
var insertGuidelineDocumentAPI = apiUrl + "Admin/InsertGuidelineDocument";
var openGuidelineDocumentAPI = apiUrl + "Admin/OpenGuidelineDocument";
var getGuidelineDocumentAPI = apiUrl + "Admin/GetGuidelineDocument";
var getGuidelineAcceptanceInfoAPI = apiUrl + "Admin/GetGuidelineAcceptanceInfo";
var getAdditionalDocTypesAPI = apiUrl + "Admin/GetAdditionalDocTypes";
var insertAdditionalDocumentAPI = apiUrl + "Admin/InsertAdditionalDocument";
var inserteGuidelineAcceptanceAPI = apiUrl + "Admin/InserteGuidelineAcceptance";
var GetGuidelineAcceptanceDetailsAPI = apiUrl + "Admin/GetGuidelineAcceptanceDetails";
var getAllGuidelineAcceptanceDetailsAPI = apiUrl + "Admin/GetAllGuidelineAcceptanceDetails";
var downloadAdditionalDocsAPI = apiUrl + "Admin/downloadAdditionalDocs";
var allAdditionalDocsAPI = apiUrl + "Admin/allAdditionalDocs";

//Screen config enum
var LawfirmMaintenanceConfig = 0;
var SetTimeKeeperRateConfig = 1;
var MatterInfoConfig = 2;
var DivisionMaintenanceConfig = 3;


//Notification Letter Format
var getNotificationLetterFormatDivisonIdAPI = apiUrl + "letterformat/getDivisions";
var getNotificationLetterFormatDivisionLOBsAPI = apiUrl + "letterformat/getDivisionLOBs";
var getNoticeLetterInfoByIdAPI = apiUrl + "letterformat/getNoticeLetterInfoById";
var notificationLetterFormatSaveAPI = apiUrl + "letterformat/notificationLetterFormatSave";
var getNotificationLetterCommentsAPI = apiUrl + "letterformat/getNoticeLetterComments";
var updateNoticeLetterCommentAPI = apiUrl + "letterformat/updateNoticeLetterComment";
var deleteNoticeLetterCommentAPI = apiUrl + "letterformat/deleteNoticeLetterComment";
var getMatterSummaryLabelsAPI = apiUrl + "letterformat/getMatterSummaryLabels";


//UCodeSets-Phase Activity

var getUcodeSetsDataAPI = apiUrl + "ucodesets/getucodesetsdata";
var insertUpdateUcodeSetAPI = apiUrl + "ucodesets/insertupdateucodeset";
var deleteUcodeSetAPI = apiUrl + "ucodesets/deleteucodeset";
var getUcodeActivitiesDataAPI = apiUrl + "ucodesets/getucodeactivitiesdata";
var getUcodePhasesDataAPI = apiUrl + "ucodesets/getucodephasesdata";

var insertUpdateUcodeActivityAPI = apiUrl + "ucodesets/insertupdateucodeactivity";
var deleteUcodeActivityAPI = apiUrl + "ucodesets/deleteucodeactivity";
var getUcodeActivityCountAPI = apiUrl + "ucodesets/getucodeactivitycount";

var insertUpdateUcodePhaseAPI = apiUrl + "ucodesets/insertupdateucodephase";
var deleteUcodePhaseAPI = apiUrl + "ucodesets/deleteucodephase";
var getUcodePhaseTasksAPI = apiUrl + "ucodesets/getucodephasetasks";

var insertUpdateUcodePhaseTaskAPI = apiUrl + "ucodesets/insertupdateucodephasetask";
var deleteUcodePhaseTaskAPI = apiUrl + "ucodesets/deleteucodephasetask";
var getUcodeTaskCountAPI = apiUrl + "ucodesets/getucodetaskcount";

//Panel line item filter sort
var geLineitemsForSearchAPI = apiUrl + "invoice/getlineitemdetailsforsearch";
var getLineItemListFilterDetailsAPI = apiUrl + "invoice/getpanellineitemlistfilterdetails";
var getLineItemListFilterSearchAPI = apiUrl + "invoice/getlineitemfiltersearch";
var InsertLineItemFilterSortValuesAPI = apiUrl + "invoice/InsertLineItemFilterSortValues";
var GetCCFilterSortValuesAPI = apiUrl + "Admin/GetCCFilterSortValues";
var insertCompcodeFilterSortValuesAPI = apiUrl + "Admin/InsertCompcodeFilterSortValues";

//Insignificant Words
var getInsignificantWordsData = apiUrl + "Admin/getInsignificantHomeData";
var insertUpdateInsignificantWordData = apiUrl + "Admin/checkInsignificantDuplicate";
var deleteInsignificantWordsData = apiUrl + "Admin/deleteInsignificantWord";

//Appeal rule 
var getDivisionAppealRulesData = apiUrl + "Admin/getDivisionAppealRulesData";
var insertUpdateDivisionAppealRuleData = apiUrl + "Admin/insertUpdateDivisionAppealRuleData";
var DeleteDivisionAppealRuleRow = apiUrl + "Admin/DeleteDivisionAppealRuleRow";
var getDivisionddlData = apiUrl + "Admin/getDivisionddlData";
var getApeealddlData = apiUrl + "Admin/getApeealddlData";

//Billing Cycle Rules
var getBillingCycleRulesAPI = apiUrl + "systemoption/getBillingCycleRules";
var deleteBillingCycleRulesAPI = apiUrl + "systemoption/deleteBillingCycleRules";
var updateBillingCycleRulesAPI = apiUrl + "systemoption/updateBillingCycleRules";
var insertBillingCycleRulesAPI = apiUrl + "systemoption/insertBillingCycleRules";
var getDivisionsToSetInvoicesThresholdAmountAPI = apiUrl + "systemoption/getDivisionsToSetInvoicesThresholdAmount";
var getBillingRulesDivisionLOBsAPI = apiUrl + "systemoption/getBillingRulesDivisionLOBs";

//Admin Locale
var getlocaleDetails = apiUrl + "Admin/getLocaleData";
var updateLocale = apiUrl + "Admin/updateLocale";
var insertLocale = apiUrl + "Admin/insertLocale";
var deleteLocale = apiUrl + "Admin/deleteLocale";

//doc permission
var getDocUserGroupOptionsAPI = apiUrl + "systemoption/getDocUserGroupOptions";
var insertGroupDocOptionsAPI = apiUrl + "systemoption/insertGroupDocOptions";
var deleteGroupDocOptionsAPI = apiUrl + "systemoption/deleteGroupDocOptions";
//Invoice Processing options

var getinvprocessingoptionsAPI = apiUrl + "Admin/getinvprocessingoptions";
var insertinvoiceapprprocessingoptionsAPI = apiUrl + "Admin/insertinvoiceapprprocessingoptions";
var updateinvoiceApprprocessingoptionsAPI = apiUrl + "Admin/updateinvoiceApprprocessingoptions";
var deleteInvoiceApprProcessingOptionsAPI = apiUrl + "Admin/deleteInvoiceApprProcessingOptions";

var getcultureAPI = apiUrl + "Admin/getculture";
var getsystemparentcoAPI = apiUrl + "Admin/getsystemparentco";
var getMatterInfoSupportDataAPI = apiUrl + "matter/getMatterInfoSupportData";
var updatesystemparentcoAPI = apiUrl + "Admin/updatesystemparentco";
var getAdditionalDocumentTypesAPI = apiUrl + "Admin/getAdditionalDocumentTypes";

//Page Maintenance
var getpagedataAPI = apiUrl + "Admin/getpagedata";
var getusergroupcddataAPI = apiUrl + "Admin/getusergroupcddata";
var getallpagesfamilydataAPI = apiUrl + "Admin/getallpagesfamilydata";
var isduplicatepagedataAPI = apiUrl + "Admin/isduplicatepagedata";
var addpagedataAPI = apiUrl + "Admin/addpagedata";
var updatepagedataAPI = apiUrl + "Admin/updatepagedata";
var deletepagedataAPI = apiUrl + "Admin/deletepagedata";
var getcontroldataAPI = apiUrl + "Admin/getcontroldata";
var addpagecontroldataAPI = apiUrl + "Admin/addpagecontroldata";
var updatecontroldataAPI = apiUrl + "Admin/updatecontroldata";
var isduplicatecontroldataAPI = apiUrl + "Admin/isduplicatecontroldata";
var deletecontroldataAPI = apiUrl + "Admin/deletecontroldata";
var getPagesFamilyMaintData = apiUrl + "Admin/getPagesFamilyData";
var insertPageFamMaintAPI = apiUrl + "Admin/insertPageFamilyData";
var updatePageFamMaintAPI = apiUrl + "Admin/updatePageFamilyData";
var deletePageFamMaintAPI = apiUrl + "Admin/deletePageFamilyData";
var getPageMaintPermAPI = apiUrl + "Admin/getPagePermData";
var getPageUserGroupCdAPI = apiUrl + "Admin/getPageUserGroupCdData";
var updatePagePermDataAPI = apiUrl + "Admin/updatePagePermData";
var insertPagePermDataAPI = apiUrl + "Admin/insertPagePermData";
var deletePagePermDataAPI = apiUrl + "Admin/deletePagePermData";

// Admin - Claim Handler Mapping
var claimHandlerMappingGetAllAPI = apiUrl + "Admin/ClaimHandlerMappingGetAll";
var insertClaimHandlerMappingAPI = apiUrl + "Admin/InsertClaimHandlerMapping";
var updateClaimHandlerMappingAPI = apiUrl + "Admin/UpdateClaimHandlerMapping";
var deleteClaimHandlerMappingAPI = apiUrl + "Admin/DeleteClaimHandlerMapping";

// Admin - Track Code Maintenance
var getTrackCodesAPI = apiUrl + "Admin/getTrackCodes";
var GetTrackCodesUsedInInvoiceProcessAPI = apiUrl + "Admin/GetTrackCodesUsedInInvoiceProcess";
var DeleteTrackCodeByCombinedAPI = apiUrl + "Admin/DeleteTrackCodeByCombined";
var GetTrackCodeDetailsAdminAPI = apiUrl + "Admin/GetTrackCodeDetailsAdmin";
var GetChildrenTrackCodesAPI = apiUrl + "Admin/GetChildrenTrackCodes";
var UpdateTrackCodeAPI = apiUrl + "Admin/updateTrackCode";
var AddTrackCodeAPI = apiUrl + "Admin/AddTrackCode";

//Admin Vendor Handler Mapping
var VendorHandlerMappingGetAllAPI = apiUrl + "Admin/VendorHandlerMappingGetAll";
var InsertVendorHelpermappingAPI = apiUrl + "Admin/InsertVendorHelpermapping";
var UpdateVendorHelperMappingAPI = apiUrl + "Admin/UpdateVendorHelperMapping";
var DeleteVendorHandlerMappingAPI = apiUrl + "Admin/DeleteVendorHandlerMapping";

// Admin To Do List Access
var getToDoListAccessAPI = apiUrl + "Admin/ToDoListAccessGetAll";
var getAccessNameAPI = apiUrl + "Admin/AccessNameGetAll";
var getEmpNameAPI = apiUrl + "Admin/EmpNameGetAll";
var InsertUpdateDeleteToDoTablePermissionsAPI = apiUrl + "Admin/InsertUpdateDeleteToDoTablePermissions";


// Admin Related Offices
var getAllOfficeRelationsAPI = apiUrl + "admin/GetAllOfficeRelations";
var getRelatedOfficesAPI = apiUrl + "admin/GetRelatedOffices";
var getAllDivisionOfficesAPI = apiUrl + "admin/GetAllDivisionOffices";
var officeRelationsInsertUpdateDeleteAPI = apiUrl + "admin/OfficeRelationsInsertUpdateDelete";
var relatedOfficesInsertUpdateDeleteAPI = apiUrl + "admin/RelatedOfficesInsertUpdateDelete";


//Close matter
var GetAttorneyCompositeRating = apiUrl + "matter/GetAttorneyCompositeRating";


//Data Dictionary Table Maintenance
var GetAllDataDictTablesAPI = apiUrl + "systemoption/GetAllDataDictTables";
var updateData_Dict_TablesAPI = apiUrl + "Admin/updateData_Dict_Tables";
var getTableCategoryCodesAPI = apiUrl + "systemoption/getTableCategoryCodes";
var GetAllDataDictColumnsAPI = apiUrl + "Admin/GetAllDataDictColumns";
var updateData_Dict_ColumnsAPI = apiUrl + "Admin/updateData_Dict_Columns";


//Admin - Menu
var getMenuData = apiUrl + "Admin/getmenudata";
var updateMenuData = apiUrl + "Admin/updatemenudata";
var insertMenuData = apiUrl + "Admin/insertmenudata";
var deleteMenuData = apiUrl + "Admin/deletemenudata";
var getMenuSubData = apiUrl + "Admin/getmenusubdata";
var updateMenuSubData = apiUrl + "Admin/updatemenusubdata";
var insertMenuSubData = apiUrl + "Admin/insertmenusubdata";
var deleteMenuSubData = apiUrl + "Admin/deletemenusubdata";
var getMenuSupportData = apiUrl + "Admin/getmenusupportdata";

//Case Management
var getAllEntitiesAPI = apiUrl + "CaseManagement/Entity";
var getDivisionListAPI = apiUrl + "CaseManagement/Division";
var getRelatedEntitiesDivisionsAPI = apiUrl + "CaseManagement/RelatedEntities";
var dataExchangeEntitiesAPI = apiUrl + "CaseManagement/DataExchangeEntities?entityTypeId={entityTypeId}&divisionDependentId={divisionDependentId}&entitiy={entitiy}&dataExchangeConfig={dataExchangeConfig}";
var deleteDataExchangeEntitiesAPI = apiUrl + "CaseManagement/deleteDataExchangeEntities";
var insertEntitiesDivisionRelationAPI = apiUrl + "CaseManagement/EntitiesDivisionRelation?entityTypeIdPrev={entityTypeIdPrev}&divisionIdPrev={divisionIdPrev}&entityTypeIdNew={entityTypeIdNew}&divisionIdNew={divisionIdNew}&dataExchangeConfig={dataExchangeConfig}";
var updateEntitiesDivisionRelationAPI = apiUrl + "CaseManagement/EntitiesDivisionRelation?ruleId={ruleId}&entityTypeIdPrev={entityTypeIdPrev}&divisionIdPrev={divisionIdPrev}&entityTypeIdNew={entityTypeIdNew}&divisionIdNew={divisionIdNew}&dataExchangeConfig={dataExchangeConfig}";
var deleteEntitiesDivisionRelationAPI = apiUrl + "CaseManagement/EntitiesDivisionRelation?entityTypeIdPrev={entityTypeIdPrev}&divisionIdPrev={divisionIdPrev}";

//Case Management - Default Folders
var getDivisionListDefaultFoldersAPI = apiUrl + "CaseManagement/DefaultFoldersDivision";
var getLobCdsAPI = apiUrl + "CaseManagement/DefaultFoldersLobCds";
var getDefaultFoldersAPI = apiUrl + "CaseManagement/DefaultFolders?divId={divId}&lobCd={lobCd}&EmpId={EmpId}";
var insertDefaultFolderAPI = apiUrl + "CaseManagement/DefaultFolders?folderName={folderName}&readOnly={readOnly}&active={active}&parentId={parentId}&levelId={levelId}&updateMatters={updateMatters}&divId={divId}&lobCd={lobCd}";
var updateDefaultFolderAPI = apiUrl + "CaseManagement/DefaultFolders?folderId={folderId}&folderName={folderName}&readOnly={readOnly}&active={active}&parentId={parentId}&levelId={levelId}&divId={divId}&lobCd={lobCd}";
var deleteDefaultFolderAPI = apiUrl + "CaseManagement/DefaultFolders?folderId={folderId}";

//Case Management -Common
var getPageTemplateAPI = apiUrl + "admin/getPageTemplate";


/// document Header and View Template

var getAllDocumentTypeTempatesAPI = apiUrl + "documentheader/getAllDocumentTypeTempates"
var insertDeleteHeaderDocTemplateAPI = apiUrl + "documentheader/insertDeleteHeaderDocTemplate"
var getDocTypeForTemplateAPI = apiUrl + "documentheader/getDocTypeForTemplate"
var getLobCdsHeaderAPI = apiUrl + "documentheader/getLobCds"
var getDivisions = apiUrl + "documentheader/getDivisions"
var getCMDocHeaderTemplateAPI = apiUrl + "documentheader/getCMDocHeaderTemplate"
var checkDuplicateDocumentHeaderTemplateDataAPI = apiUrl + "documentheader/CheckDuplicateDocumentHeaderTemplateData"
var insertUpdateDeleteDocHeaderTemplateAPI = apiUrl + "documentheader/insertUpdateDeleteDocHeaderTemplate"
var deleteEntitiesDivisionRelationAPI = apiUrl + "CaseManagement/EntitiesDivisionRelation?entityTypeIdPrev={entityTypeIdPrev}&divisionIdPrev={divisionIdPrev}";
var getDocTypesAPI = apiUrl + "Admin/getDocTypeGetAll";
var getDocTypeCatAPI = apiUrl + "Admin/getDataForDropDownCatID";
var updateDocTypeCatAPI = apiUrl + "Admin/updateDocType";
var insertDocTypeAPI = apiUrl + "Admin/insertDocType";
var deleteDocTypeAPI = apiUrl + "Admin/deleteDocType";
var deleteEntitiesDivisionRelationAPI = apiUrl + "CaseManagement/EntitiesDivisionRelation?entityTypeIdPrev={entityTypeIdPrev}&divisionIdPrev={divisionIdPrev}";

/// Payment Information

var getExtractedDatesAPI = apiUrl + "PaymentInformation/GetExtractedDates";
var getPaymentsAPI = apiUrl + "PaymentInformation/GetPayments";
var searchPaymentsAPI = apiUrl + "PaymentInformation/SearchPayments?callType={callType}&firstName={firstName}&matterName={matterName}&matterId={matterId}&invoiceId={invoiceId}&extractDate={extractDate}";
var resetPaymentsAPI = apiUrl + "PaymentInformation/ResendPayments?callType={callType}&paymentIds={paymentIds}&EmployeeId={EmployeeId}";
var resetPaymentsAllAPI = apiUrl + "PaymentInformation/ResendPaymentsAll";
var getPendingPayment = apiUrl + "PaymentInformation/GetPendingPayments";
var getExtractedPayment = apiUrl + "PaymentInformation/GetExtractedPayments";
var paymentError = apiUrl + "PaymentInformation/GetPaymentErrors";

//Admin - Emails Audit - LSS-11619
var getEmailsAudit = apiUrl + "Admin/getEmailsAudit";

//Admin - Auditor Assignment 
var getPageDropDownDataListAPI = apiUrl + "Admin/GetPageDropDownDataList";
var getAllAssignAuditorRowsAPI = apiUrl + "Admin/GetAssignAuditorDetails";
var updateAuditorAssignmentInformationAPI = apiUrl + "Admin/UpdateAuditorAssignmentInformation";
var deleteAuditorAssignmentInformationAPI = apiUrl + "Admin/DeleteAuditorAssignmentInformation";

//Case Management - page control maintanenace
var getPageFamilyListAPI = apiUrl + "CaseManagement/GetPageFamilyList";
var getPageDataAPI = apiUrl + "CaseManagement/GetPageData";
var insertPageControlDataAPI = apiUrl + "CaseManagement/InsertPageControlData";
var deletePageControlDataAPI = apiUrl + "CaseManagement/DeletePageControlData";
var isDuplicateDataAPI = apiUrl + "CaseManagement/IsDuplicateData";
var updatePageControlDataAPI = apiUrl + "CaseManagement/UpdatePageControlData";
var getPageListOfSelectedFamilyAPI = apiUrl + "CaseManagement/GetPageListOfSelectedFamily";
var getPageControlDataOnSearchAPI = apiUrl + "CaseManagement/GetPageControlDataOnSearch";
//Admin - Data Exchange Logging
var GetDESupportInfoAPI = apiUrl + "Admin/GetDESupportInfo";
var GetDataExchangeLoggingResultsAPI = apiUrl + "Admin/GetDataExchangeLoggingResults";
var GetPushedPacketForRequestIdAPI = apiUrl + "Admin/GetPushedPacketForRequestId";
var GetEventHistoryForRequestIdAPI = apiUrl + "Admin/GetEventHistoryForRequestId";

//Admin- Control Log Maintenanace
var getControlLogDataAPI = apiUrl + "Admin/getcontrollogdata";
var getCheckControlLog = apiUrl + "common/getismoutput";
var updateControlLogToPCE = apiUrl + "Admin/updatecontrollogtopce";
var withdrawPreSubmission = apiUrl + "Admin/withdrawpresubmission";
var GetCtrlLogViewInvoiceAPI = apiUrl + "Admin/getctrllogviewinvoice";

//Case management - page template
var getPagetemplateAPI = apiUrl + "PageTemplate/getPageTemplateData";
var getLocaleDataAPI = apiUrl + "PageTemplate/getLocaleData";
var getPageFamilyTemplateDataAPI = apiUrl + "PageTemplate/GetPageFamilyData";
var insertPageFamilyTemplateDataAPI = apiUrl + "PageTemplate/insertPageTemplateData";
var updatePageFamilyTemplateDataAPI = apiUrl + "PageTemplate/updatePageTemplateData";
var deletePageFamilyTemplateDataAPI = apiUrl + "PageTemplate/DeletePageTemplateData";

var getTemplateForLocaleAPI = apiUrl + "PageTemplate/SelectTemplateForLocale";
var getTemplateRulegridAPI = apiUrl + "PageTemplate/GetPageTemplateAppData";
var getTemplateuserGrpAPI = apiUrl + "PageTemplate/GetUserGroupCdData";
var getTemplateCompDataAPI = apiUrl + "PageTemplate/GetCompCdData";
var getTemplateDivofficeDataAPI = apiUrl + "PageTemplate/GetDivisionOfficesData";

var addpageFamilyTemplateRuleAPI = apiUrl + "PageTemplate/AddPageTemplateAppData";
var updatepageFamilyTemplateRuleAPI = apiUrl + "PageTemplate/UpdatePageTemplateAppData";
var deletepageFamilyTemplateRuleAPI = apiUrl + "PageTemplate/DeleteCommand";

var getPageTemplateControlPermissionAPI = apiUrl + "PageTemplate/GetPageTemplateControlGridData";
var updatePageTemplateControlPermissionAPI = apiUrl + "PageTemplate/UpdatePageTemplateControlGridData";
var getPageTemplateControlIddropdownDataAPI = apiUrl + "PageTemplate/GetPageTemplateControldropdownData";
var getPageTemplatePagedropdownDataAPI = apiUrl + "PageTemplate/GetPageTemplatePagedropdownData";

//Admin- Page permissions by user group code
var getUserGroupCodeAPI = apiUrl + "CaseManagement/getusergroupdata";
var getUserGroupDetailDataAPI = apiUrl + "CaseManagement/getUserGroupDetailData";
var insertUpdateDeleteUserGroupCodeAPI = apiUrl + "CaseManagement/insertUpdateDeleteUserGroupCode";
var getPageDataForUserGrpAPI = apiUrl + "CaseManagement/getPageDataForUserGrp";
var checkDupForPagePermUsGrpAPI = apiUrl + "CaseManagement/getDupRowPagePermByUserGrp";
// Admin - Prompt Pay Maintenance
var GetActiveLawFirmsAPI = apiUrl + "Admin/GetActiveLawFirms";
var GetPromtPayAPI = apiUrl + "Admin/GetPromtPay";
var GetPromptDivisionsAPI = apiUrl + "Admin/GetPromptDivisions";
var GetLawFirmOfficeListAPI = apiUrl + "Admin/GetLawFirmOfficeList";
var UpdatePromptPayMaintenanceAPI = apiUrl + "Admin/UpdatePromptPayMaintenance";
var InsertPromptPayMaintenanceAPI = apiUrl + "Admin/InsertPromptPayMaintenance";
var DeletePromptPayMaintenanceAPI = apiUrl + "Admin/DeletePromptPayMaintenance";



//Admin- Page Functions and Permissions - Permissions
var getPageFxnPermDataAPI = apiUrl + "CaseManagement/GetPagePermissionsData";
var insertUpdtDelFxnPermAPI = apiUrl + "CaseManagement/PageFunctionsPermissionsInsertUpdateDelete";
var getPageNamesAPI = apiUrl + "CaseManagement/GetPageNames";
var getPermUsersAPI = apiUrl + "CaseManagement/GetPagePermissions";
var getPageFxnGridAPI = apiUrl + "CaseManagement/GetPageFunctions";
var getPageFunctionsDataAPI = apiUrl + "CaseManagement/GetPageFunctionsData";
var pageFunctionsInsertUpdateDeleteAPI = apiUrl + "CaseManagement/PageFunctionsInsertUpdateDelete";

// Admin- Page Functions and Permissions - Integration
var getMaintenanceProcessOptsAPI = apiUrl + "Admin/GetMaintenanceProcessOptions";

// Admin- Admin Page
var getAdminPageDataAPI = apiUrl + "Admin/AdminPage";

//Expert witness
var getwitnessdataAPI = apiUrl + "ExpertWitness/getwitnessdata";
var insertwitnessdataAPI = apiUrl + "ExpertWitness/insertwitnessdata";
var updateExpertDataAPI = apiUrl + "ExpertWitness/updateExpertData";
var GetwitnessSupportdataAPI = apiUrl + "ExpertWitness/getwitnessSupportdata";
var GetProfessionaldesignationAPI = apiUrl + "ExpertWitness/GetProfessionaldesignation";
var GetStateByCountryAPI = apiUrl + "ExpertWitness/GetStateByCountry";
var getAllSchoolsAPI = apiUrl + "ExpertWitness/getAllSchools";
var getAllDegreesAPI = apiUrl + "ExpertWitness/getAllDegrees";
var GetsubspecialityAPI = apiUrl + "ExpertWitness/Getsubspeciality";
var GetMatterNotesAPI = apiUrl + "ExpertWitness/GetMatterNotes";
var getMattersForAddNotesAPI = apiUrl + "ExpertWitness/getMattersForAddNotes";
var insertExpertWitnessNotesAPI = apiUrl + "ExpertWitness/insertExpertWitnessNotes";
var deleteExpertWitnessNotesAPI = apiUrl + "ExpertWitness/deleteExpertWitnessNotes";
var deleteExpertWitnessAPI = apiUrl + "ExpertWitness/deleteExpertWitness";
var getSearchedMattersAPI = apiUrl + "ExpertWitness/getSearchedMatters";
var GetMatterActivityAPI = apiUrl + "ExpertWitness/GetMatterActivity";
var GetExportWitnessNoteAPI = apiUrl + "ExpertWitness/GetExportWitnessNote";
var deletebulkremoveTkRatesAPI = apiUrl + "timekeeper/bulkremoveTkRates"

//Timekeeper Approval Screen
var getTKApprovalDataAPI = apiUrl + "Admin/getTKApprovalData";
var insertUpdDelEmailTypeAPI = apiUrl + "Admin/insertUpdDelEmailType";
var getFileExtensionAPI = apiUrl + "common/getfileextension";

//Help Maintenance
var getHelpMaintAPI = apiUrl + "Admin/getHelpMaintenanceData";
var insertUpdDelHelpMaintAPI = apiUrl + "Admin/insertHelpMaintenanceData";
var getHelpMaintUserGroupOptionsAPI = apiUrl + "systemoption/getHelpMaintUserGroupOptions";
var getDupCheckIndHelpMaintAPI = apiUrl + "Admin/getDupCheckIndHelpMaint";
var insertHelpMaintOptionsAPI = apiUrl + "systemoption/insertHelpMaintOptions";
var deleteGroupHelpOptionsAPI = apiUrl + "systemoption/deleteGroupHelpOptions";

var MatterDashboardAPI = apiUrl + "matter/Dashboard";

//Disallow Inactivation
var saveFileAssignAPI = apiUrl + "Matter/saveFileAssign";
//Docman cloning
var GetRootDocmanIDAPI = apiUrl + "matter/GetRootDocmanID";

var GetDispositionTypeCodesDataAPI = apiUrl + "supportdata/GetDispositionTypeCodesData";

//Starts--URL's added by Manika
//tools Legal Data Analytics 
var GetSearchedLegalData = apiUrl + "LegalDataAnalytics/GetSearchedLegalData";

//tools Premonition Courts 
var SavePremonitionData = apiUrl + "LegalDataAnalytics/SavePremonitionData";

//tools Premonition Country 
var GetPremonitionCountry = apiUrl + "LegalDataAnalytics/GetPremonitionCountry";

//tools Premonition States 
var GetPremonitionState = apiUrl + "LegalDataAnalytics/GetPremonitionState";

//tools Premonition County 
var GetPremonitionCourt = apiUrl + "LegalDataAnalytics/GetPremonitionCourt";

//tools Premonition Case Type 
var GetPremonitionCaseType = apiUrl + "LegalDataAnalytics/GetPremonitionCaseType";

//tools Premonition Attorney 
var GetPremonitionAttorney = apiUrl + "LegalDataAnalytics/GetPremonitionAttorney";

//Matter Litigation Type
var getLitigationScanCaseTypeAPI = apiUrl + "matterinfo/GetLitigationScanCaseType";
var getLitigationScanDataAPI = apiUrl + "matterinfo/GetLitigationScanData";
var GetAllLSSCaseTypesAPI = apiUrl + "matterinfo/GetAllLSSCaseTypes";
var GetAllLitigationCaseTypesAPI = apiUrl + "matterinfo/GetAllLitigationCaseTypes";
var GetCaseTypeMappingDataAPI = apiUrl + "supportdata/getCaseTypeMappingData";
var GetPremonitionLogAPI = apiUrl + "LegalDataAnalytics/GetPremonitionLog";
var GetCountyMappingDataAPI = apiUrl + "supportdata/getCountyMappingData";
var GetAllLitigationCountyAPI = apiUrl + "matterinfo/GetAllLitigationCounties";
var GetTimekeeperSummaryAPI = apiUrl + "matter/GetTimekeeperSummary";
var CalculateLitigationScanDurationAPI = apiUrl + "matterinfo/CalculateLitigationScanDuration";
var GetLitigationScanPDFByteArrayAPI = apiUrl + "matterinfo/GetLitigationScanPDFByteArray";
var GetPremonitionEndpointsAPI = apiUrl + "LegalDataAnalytics/GetPremonitionEndpoints";
var GetLitigationScanSummaryAPI = apiUrl + "LegalDataAnalytics/GetLitigationScanSummary";
var GetLitigationScanCountyAPI = apiUrl + "matterinfo/GetLitigationScanCounty";
var GetLSSScanCountyAPI = apiUrl + "matterinfo/GetLSSScanCounty";
var GetLSSCountyAPI = apiUrl + "matterinfo/GetAllLSSSCounty";
var SaveCountyPremonitionDataAPI = apiUrl + "matterinfo/SavePremonitionCounty";
var InsertfindCaseseAPI = apiUrl + "LegalDataAnalytics/GetPremonitionFindCases";
//End--URL's added by Manika

var getListOfDivisionsAPI = apiUrl + "timekeeper/GetListOfDivisions";
var CheckRowsInDLOBAPI = apiUrl + "timekeeper/CheckRowsInDLOB";

var getAllCompaniesAddress = apiUrl + "division/GetAllCompaniesAddress";
var updateMelissaAddressStatus = apiUrl + "division/UpdateMelissaAddressStatus";

// Invoice Options For Closed Matters
var GetInvoiceOptionsForCloseMatterAPI = apiUrl + "systemoption/getInvoiceOptionsForCloseMatter";
var InsertInvoiceOptionsForCloseMatterAPI = apiUrl + "systemoption/insertInvoiceOptionsForCloseMatter";
var UpdateInvoiceOptionsForCloseMatterAPI = apiUrl + "systemoption/updateInvoiceOptionsForCloseMatter";
var DeleteInvoiceOptionsForCloseMatterAPI = apiUrl + "systemoption/deleteInvoiceOptionsForCloseMatter";
var GetExcHrsInvoiceDetails = apiUrl + "invoice/GetExcHrsInvoiceDetails";

//
var getClaimantsForAdd = apiUrl + "matter/getClaimantsForAdd";
var addExistingClaimantsAPI = apiUrl + "matter/addExistingClaimants";

var getClonedMattersAPI = apiUrl + "matter/getClonedMatters";
var getErosionHistoryAPI = apiUrl + "matter/GetErosionHistory";
var UpdateParentDeductibleFlagAPI = apiUrl + "matter/UpdateParentDeductibleFlag";

//Diversity API
var getlfuserdataforloginAPI = apiUrl + "diversity/getlfuserdataforlogin";
var checkifdiversityupdatedAPI = apiUrl + "diversity/checkifdiversityupdated";

var getlawfirmemployeedetailsAPI = apiUrl + "lawfirm/getlawfirmemployeedetails"
var UpdateParentDeductibleFlagAPI = apiUrl + "matter/UpdateParentDeductibleFlag";
var CallMetClaimWSAPI = apiUrl + "common/CallMetClaimWS";
var isdocumentsystemgenerated = apiUrl + "matter/isdocumentsystemgenerated";
var getManagerAPI = apiUrl + "matter/getmanager";
var SendMailToManagerAPI = apiUrl + "matter/SendNotoficationMailtoManager";
var getPrimaryAndBillingEmailId = apiUrl + "common/getPrimaryAndBillingEmailId";
var OutlookEventSync = apiUrl + "Calendar/OutlookEventSync";
var OutlookEventDelete = apiUrl + "Calendar/OutlookEventDelete";
var NotifyLeadAttorneyOnStrategyChangeAPI = apiUrl + "matter/NotifyLeadAttorneyOnStrategyChange";
var GetAppSettingValueAPI = apiUrl + "common/GetAppSettingValue";
var getBudgetDocumetsAPI = apiUrl + "matter/getBudgetDocumets";

// For Sisense Authentication 
var getSisenseAccessStatus = apiUrl + "common/GetSisenseAccessStatus";

//Automatic Initial budget approval
var GetAutomaticInitialBudgetApprovalAPI = apiUrl + "systemoption/getAutomaticInitialBudgetApproval";
var InsertUpdateDeleteAutobudgetapprovalAPI = apiUrl + "systemoption/insertupdatedeleteAutobudgetapproval";
