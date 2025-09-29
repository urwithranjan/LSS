lssMvcApp.controllerProvider.register("MatterInfoCtrl", ['$scope', '$controller', '$timeout', '$parse', 'commonLssService', '$filter', '$route', '$templateCache', '$window', '$sce', '$location', '$uibModal', '$rootScope', function ($scope, $controller, $timeout, $parse, commonLssService, $filter, $route, $templateCache, $window, $sce, $location, $uibModal, $rootScope) {
    updateTokens();
    commonLssService.setTitle("Matter Info");
    $scope.IsSuperUserArch = false;
    $scope.ScrollBeforeDirectorySearchX = 0;
    $scope.ScrollBeforeDirectorySearchY = 0;
    $scope.InitialStrategyId = 0;
    $scope.SendStrategyEmail = false;
    $scope.headerDataa = localStorageService.get("HeaderData");
    $scope.ldaFlag = false;

    $scope.getHeaderValues = function () {
        let homeData = [];
        homeData = $scope.headerDataa.links.Tools.sub;
        for (var i = 0; i < homeData.length; i++) {
            if (homeData[i].key == 'LDA') {
                $scope.ldaFlag = true;
            }
        }
    }
    $scope.getHeaderValues();

    var profileData = localStorageService.get("userProfileData");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmMatterInfo) != 'undefined')
            confirmLeavePage(event, $scope.frmMatterInfo.$dirty, commonLssService.getTarget())
    });
    $scope.callprint = function () {
        window.focus();
        window.print();
    }
    var MatterSavedURL = "Views/Matter/MatterInformation/_MatterManagementBaseSavedSearch.html";
    var validator;
    var matterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('ClaimantPanelGridExport', 'claimGrid'));
    var searchDirScope = $scope.$new();
    $scope.previousFirmId = 0;
    $scope.preFirmId = 0;
    $scope.AccTypeCnt = true;
    $scope.SetJuriLossLoc = "N";
    $scope.MatterAcceptanceReq = "Y";
    var dataExchangeMessage = "";
    $scope.lobcheck = true;
    $scope.cRepEmailTo = "";
    //var searchLFScope = $scope.$new();
    localStorageService.add("ParentScreenData", null);
    var _AllowMLFirms = "";
    var MenuFlag = 0;
    angular.element(document).ready(function () {
        $scope.isFromInvoice = true;
        var hideButtons = localStorageService.get("HideSaveAndCancelButtons");
        localStorageService.remove("HideSaveAndCancelButtons");
        if (hideButtons) {
            $scope.isFromInvoice = false;
            $scope.showme = false;
        }
    });
    $scope.vBudgetType = "";
    $scope.firmStatus = "";
    $scope.varPlanningStatus = "";
    $scope.varStaffingStatus = "";
    $scope.varBudgettingStatus = "";
    var latestDocInfo;
    $scope.RequiredFieldsList = [];
    var RequiredFieldsMissing = false;
 
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.RequiredFieldsList = commonLssService.getRequiredFieldsList();
    $scope.toolbarConfig = [
        { "CLIENT_ID": "MMDETAIL_PREV", "PARENT_ID": 0, "TOOL_TIP": $scope.Labels.lblPrev, "SERVER_EVENT_IND": "FALSE", "IMAGE_SOURCE": "fa fa-arrow-circle-left", "TOOL_TEXT": $scope.Labels.lblPrev },
        { "CLIENT_ID": "MMDETAIL_PROC", "PARENT_ID": 0, "TOOL_TIP": $scope.Labels.lblProcess, "SERVER_EVENT_IND": "TRUE", "IMAGE_SOURCE": "fa fa-cog", "TOOL_TEXT": $scope.Labels.lblProcess },
        { "CLIENT_ID": "MMDETAIL_NEXT", "PARENT_ID": 0, "TOOL_TIP": $scope.Labels.lblNext, "SERVER_EVENT_IND": "FALSE", "IMAGE_SOURCE": "fa fa-arrow-circle-right", "TOOL_TEXT": $scope.Labels.lblNext },
        { "CLIENT_ID": "MMDETAIL_NAV", "PARENT_ID": 1, "TOOL_TIP": $scope.Labels.lblNavigate, "SERVER_EVENT_IND": "FALSE", "IMAGE_SOURCE": "fa fa-bars", "TOOL_TEXT": $scope.Labels.lblNavigate },
        { "CLIENT_ID": "MMDETAIL_GOTOSEARCH", "PARENT_ID": 2, "TOOL_TIP": $scope.Labels.lblSearch, "SERVER_EVENT_IND": "FALSE", "IMAGE_SOURCE": "fa fa-search-plus", "TOOL_TEXT": $scope.Labels.lblSearch },

    ]

    //Added to get LeadAttorney value from LeadAttorney page
    $scope.$on('LeadAttorneyRatting', function (event, args) {
        $scope.MatterStatusInfo.LeadAttorney = args.LeadAttorney;
        $scope.MatterStatusInfo.LeadAttorneyId = args.LeadAttorneyId;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    });

    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });


    $(window).bind('scroll', function () {
        var winWidth = 20;
        if ($(window).width() <= 979) {
            winWidth = 100;
        }
        if ($(window).scrollTop() > winWidth) {
            $('#menuBarPanelMob').addClass('fixed');
            //$('#menuBarPanelDesktop').addClass('fixed');
            $('#pageTitle').addClass('fixedTitle');
        } else {
            $('#menuBarPanelMob').removeClass('fixed');
            // $('#menuBarPanelDesktop').removeClass('fixed');
            $('#pageTitle').removeClass('fixedTitle');
        }
    });
    //added  for geting status budget option
    $scope.Budgeting = false;
    //added  for disabled all inputs when closed metter
    $scope.isclosematter = true;
    $scope.isPopup = false; //LSS-2054 Matter Info Popup should be read-only
    $scope.listViewTemplateSearchInfo = $("#templateSearchInfo").html();
    $scope.listViewTemplateStatusInfo = $("#templateStatusInfo").html();
    $scope.listViewTemplateClaimInfo = $("#templateClaimInfo").html();
    $scope.listViewTemplateCountryInfo = $("#templateCountryInfo").html();
    $scope.listViewTemplatePolicyInfo = $("#templatePolicyInfo").html();
    $scope.screenConfig = localStorageService.get("screenConfigInfo").ScreenInfo[MatterInfoConfig];

    $scope.RequiredFields = GetScreenRequiredFieldsLabels("MatterInfo");

    //$scope.Labels = commonLssService.getCurrentLabels();
    //$scope.CloseLabels = commonLssService.getCurrentLabels();
    $scope.CommonLabels = commonLssService.getCurrentLabels();
    $scope.lblCommon = localStorageService.get("commonLabels");
    $scope.OptsSec = $scope.screenConfig.ConfigDetails[0].Visible;
    $scope.AttrIcon = $scope.screenConfig.ConfigDetails[3].Disabled;
    $scope.FirmSelected = false;

    var firstWindowOpen = true;

    $scope.listViewTemplateClaimant = $("#empty-template").html();
    $scope.listViewEditTemplateClaimant = $("#detail-template").html();

    var searchPanelBar = $("#panelbar").kendoPanelBar().data("kendoPanelBar");

    var statusPanel = $("#statusPanel").kendoPanelBar().data("kendoPanelBar");
    var claimPanel = $("#claimPanel").kendoPanelBar().data("kendoPanelBar");
    var claimantPanel = $("#claimantsPanel").kendoPanelBar().data("kendoPanelBar");
    var countryPanel = $("#countryPanel").kendoPanelBar().data("kendoPanelBar");
    var policyPanel = $("#policyPanel").kendoPanelBar().data("kendoPanelBar");
    var _matterstatusid;
    var _CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    var _usergroupcode = localStorageService.get("userProfileData").UserGroupCode;
    var _matterstatus;
    var deleteColumnIndex = 4;
    var deleteColumnIndexCov = 11;

    localStorageService.add("ICARequired", false);
    $scope.CompanyTypeCode = _CompanyTypeCode;
    $scope.MatterTitle = $sce.trustAsHtml("<span class='smallerText'> Matter: | Claim Number:</span>");
    $scope.StatusTitle = $sce.trustAsHtml("<span class='smallerText'> |  Status: </span>");
    $scope.ClaimTitle = $sce.trustAsHtml("<span class='smallerText'>Claim Number: | Claim Handler: </span>");
    $scope.CountryTitle = $sce.trustAsHtml("<span class='smallerText'>Country:  | Jurisdiction:  | Juris Type: </span>");
    $scope.PolicyTitle = $sce.trustAsHtml("<span class='smallerText'>Policy Number:  | Effective Date:  | Policy Holder: </span>");
    $scope.checkboxModel = {
        PendingClosure: false,
        CloseMatter: false
    };


    function EnableAssignedAuditorDd() {
        if (_usergroupcode.toUpperCase() == 'GATEKEEPER')
            return true;
        else if (localStorageService.get("userProfileData").EmployeeId == $scope.MatterVenueInfo.AssignedAuditor)
            return false;
        else if (_usergroupcode.toUpperCase() == "AUDITOR")
            return true;
        else
            return false;
    }
    function EnableAuditorRevCb() {
        if (_usergroupcode.toUpperCase() == "AUDITOR")
            return true;
        else
            return false
    }
    $scope.CheckboxChange = function (key) {
        switch (key) {
            case 'PendingClosure':
                if ($scope.checkboxModel.PendingClosure) {
                    $scope.checkboxModel.CloseMatter = false;
                    _matterstatusid = 6;
                }
                break;
            case 'CloseMatter':
                if ($scope.checkboxModel.CloseMatter) {
                    $scope.checkboxModel.PendingClosure = false;
                    _matterstatusid = 7;
                }
                break;
        }
    }

    function GetToolTipLoad() {

        var grdId = "";
        if ($scope.showAddClaimantButtons)
            grdId = "coverageGrid";
        else
            grdId = "claimGrid";
        $("#" + grdId).kendoTooltip({
            filter: ".k-grid-content td.hasTooltip",
            //position: "right",
            content: function (e) {
                var elements = $(e.target.html());
                var idVal = $(elements[0]).find("select")[0];
                if (idVal != undefined)
                    return $("#" + idVal.id).data("kendoDropDownList").text();
                else
                    return e.target.html();
            },
            show: function (e) {
                if (this.content.text() != "") {
                    this.content.parent().css("visibility", "visible");
                }
                else
                    this.content.parent().css("visibility", "hidden");
            }
        });
    }
    function GetToolTip() {

        var grdId = "";
        if ($scope.showAddClaimantButtons)
            grdId = "coverageGrid";
        else
            grdId = "claimGrid";
        if ($("#" + grdId).data("kendoTooltip") != undefined)
            $("#" + grdId).data("kendoTooltip").destroy();
        GetToolTipLoad();
    }

    //LSS-970
    var arr = $location.search();
    var _matterId;
    var _firmId;
    //var _firmName;
    var _popupIndicator = "";
    localStorageService.add("_ViewFromInvoice", false);
    if (Object.keys(arr).length > 0) {
        _matterId = arr.MatterId;
        _firmId = arr._firmId;
        //_firmName = arr._firmName;
        localStorageService.add("MatterId", arr.MatterId);
        sessionStorage.setItem("MatterId", arr.MatterId);
        localStorageService.add("_matterId", arr.MatterId);
        localStorageService.add("EventTypeId", arr.EventTypeId);
        localStorageService.add("_firmId", arr._firmId);
        localStorageService.add("PanelId", arr.PanelId);
        //localStorageService.add("_firmName", arr._firmName);
    }
    else {
        if (commonLssService.isPopupOpen()) {
            var params = commonLssService.getPopupParameters();
            _matterId = params.matterId;
            _firmId = params.firmId;
            _popupIndicator = params.PopupIndicator;
        }
        else {
            var url = window.location.hash;
            var url = decodeURIComponent($location.url());
            var Ids = url.substring(url.lastIndexOf('/') + 1).split(",");
            _matterId = Ids[0];
            _firmId = Ids[1];
            _popupIndicator = Ids[2];
            //_firmName = Ids[3];
            //if (typeof Ids[4] != 'undefined' && Ids[4].length > 0) {
            //    _firmName = _firmName + ',' + Ids[4];
            //}
        }
        if (_popupIndicator == "ATTRating") {
            var _CompanyId = localStorageService.get("userProfileData").CompanyId;
            if (_CompanyTypeCode == 'L' && _CompanyId != _firmId) {
                $location.url("/Matter/Matter/");
            }
            else {
                localStorageService.add("EventTypeId", 9999);
                localStorageService.add("PanelId", "AttorneyRating");
            }
        }

        localStorageService.add("MatterId", _matterId);
        sessionStorage.setItem("MatterId", _matterId);
        localStorageService.add("_matterId", _matterId);
        localStorageService.add("_firmId", _firmId);
        //localStorageService.add("_firmName", _firmName);
    }

    $scope.ParentCompanyName = "";
    $scope.MatterInfoSupportData = commonLssService.getMatterInfoSupportData();
    // Check for LOB ReserveType Validation
    $scope.LobReserverTypeValidationEnabled = false;
    var _AllowMLFirmsFromDB = "";
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    if (systemParentCoOptions[0].SendEmailToSecondaryClaimRepInd == "Y") localStorageService.add("SendEmailToSecondaryClaimRepInd", true);
    if (systemParentCoOptions[0].SETJURISDLOCASLOSSLOC == "Y") $scope.SetJuriLossLoc = "Y";
    if (systemParentCoOptions[0].MatterAcceptanceRequiredforBudgetStsff == "N") $scope.MatterAcceptanceReq = "N";
    $scope.AllowTrailDateReminderForLawfirm = systemParentCoOptions[0].AllowTrailDateReminderForLawfirm;
    $scope.InterimreportReminder = systemParentCoOptions[0].InterimreportReminder;
    $scope.ShowBudgetTypeInd = systemParentCoOptions[0].ShowBudgetTypeInd;
    $scope.ShowDepositionOnMIP = systemParentCoOptions[0].ShowDepositionOnMIP;
    $scope.DataexchangeConfig = systemParentCoOptions[0].DATAEXCHANGECONFIG;

    $scope.takeGridData = function () {
        var Mattercriateria =
            localStorageService.get("MatterCriteria")

        return {
            envId: localStorageService.get("userProfileData").EnvId,
            companyTypeCd: Mattercriateria.BasecompanyTypeCd,
            userGroupCd: Mattercriateria.BaseuserGroupCd,
            empId: Mattercriateria.empId,
            compId: Mattercriateria.BasecompId,
            divOfficeId: Mattercriateria.BasedivOfficeId == undefined ? 0 : Mattercriateria.BasedivOfficeId,
            includeMatters: Mattercriateria.BaseincludeMatters == undefined ? "N" : Mattercriateria.BaseincludeMatters,
            excludeMatters: Mattercriateria.BaseexcludeMatters == undefined ? "N" : Mattercriateria.BaseexcludeMatters,
            matterId: Mattercriateria.BasematterId,
            caseLevel: Mattercriateria.BasecaseLevel == undefined ? 0 : Mattercriateria.BasecaseLevel,
            divisionId: Mattercriateria.BasedivisionId == undefined ? 0 : Mattercriateria.BasedivisionId,
            matterName: Mattercriateria.BasematterName,
            claimNumber: Mattercriateria.BaseclaimNumber == undefined ? null : Mattercriateria.BaseclaimNumber,
            firmName: Mattercriateria.BasefirmName == undefined ? null : Mattercriateria.BasefirmName,
            sortColumn: "matter_id asc",
            iFirstRow: Mattercriateria.firstrow,
            iLastRow: 100,
            claimRep: Mattercriateria.BaseclaimRep == undefined ? null : Mattercriateria.BaseclaimRep,
            manager: Mattercriateria.BaseManager == undefined ? null : Mattercriateria.BaseManager,
            supervisor: Mattercriateria.BaseSupervisor == undefined ? null : Mattercriateria.BaseSupervisor,
            leadAttorney: Mattercriateria.BaseLeadAttorney == undefined ? null : Mattercriateria.BaseLeadAttorney,
            matterProcessingOption: Mattercriateria.BasematterProcessingOption == undefined ? null : Mattercriateria.BasematterProcessingOption,
            //FromSearchLookUp: Mattercriateria.BaseFromSearchLookUp == undefined ? false : Mattercriateria.BaseFromSearchLookUp,
            FromSearchLookUp: false,
            gridFilterString: ""

        };
    }

    function PrevandNextMetthod(mode) {
        index = -1;

        var result = localStorageService.get("Matterresult");
        $scope.Matterresult = result;
        if ($scope.Matterresult !== null && $scope.Matterresult !== undefined) {

            var ind = $scope.Matterresult.filter(function (obj, i) {
                return obj.MatterId == localStorageService.get("MatterId") ? index = i : 0;
            });
            if (mode == "P") {
                if (index > 0) {
                    prevmatte = $scope.Matterresult[index - 1];
                    _matterId = prevmatte.MatterId;
                    _firmId = prevmatte.FirmId;
                    $location.url("/Matter/Matter/MatterInfo/" + _matterId + "," + _firmId + "," + _matterId);
                }
                else {
                    bootbox.alert({
                        message: "User has reached beginning of the matter list", title: "Information"
                    });

                }
                //window.location = returnFullUrl("/Matter/Matter/MatterInfo/" + matIdURL + "," + firmIdURL + ",NOPOPUP" + "," + firmNameURL + "/");


            }
            else {
                if (index < 100) {
                    nextmatter = $scope.Matterresult[index + 1];
                    _matterId = nextmatter.MatterId;
                    _firmId = nextmatter.FirmId;
                    $location.url("/Matter/Matter/MatterInfo/" + _matterId + "," + _firmId + "," + _matterId);
                }
                else {
                    bootbox.alert({
                        message: "User has reached end of the matter list", title: "Information"
                    });

                }
            }

        }

    }
    function openMatterlist() {
        $rootScope.modalInstance = $uibModal.open({
            templateUrl: MatterSavedURL,
            scope: $scope,
            size: 'lg',
            backdrop: 'static',
            windowClass: 'mattermodel'
        });
    }


    $scope.Toolbaarfunction = function (key) {
        switch (key) {
            case 'MMDETAIL_PREV':
                PrevandNextMetthod('P');
                break;
            case 'MMDETAIL_PROC':
                return;
                break;
            case 'MMDETAIL_NAV':
                openMatterlist();
                break;
            case 'MMDETAIL_GOTOSEARCH':
                if ($scope.sysenvironment == 'D') {
                    $location.url("/Dual/Matter/SearchMatter");
                }
                else {
                    $location.url("/Matter/Matter/");
                }
                break;
            case 'MMDETAIL_NEXT':
                PrevandNextMetthod('N');
                break;

        }

    }

    //Show/Hide select processing option for Division/Lawfirm user
  
    var PageKeyData = localStorageService.get("SelectCMPageTemplateSettings");
    var dataArray = typeof test === "string" ? JSON.parse(PageKeyData) : PageKeyData;

    var getStateCode = (id) => dataArray.find(item => item.ControlID === id)?.StateCode || null;

    var rd_ebilling_edit_state_cd = getStateCode("rd_Ebilling");
    var rd_ManagedMatter_edit_state_cd = getStateCode("rd_ManagedMatter");
    var chk_budgeting_edit_state_cd = getStateCode("chk_budgeting");
    var chk_planning_edit_state_cd = getStateCode("chk_planning");
    var chk_staffing_edit_state_cd = getStateCode("chk_staffing");

    if ((localStorageService.get("userProfileData").CompanyTypeCode === 'L') || (rd_ebilling_edit_state_cd === 'R' && rd_ManagedMatter_edit_state_cd === 'R' &&
        chk_budgeting_edit_state_cd === 'R' && chk_planning_edit_state_cd === 'R' && chk_staffing_edit_state_cd==='R')) {
        $scope.showme = true;
        $scope.disable = true;
        $scope.maindivSelectprocessingoption = true;
    }
    else {
         $scope.showme = true;
        $scope.disable = false;
        $scope.maindivSelectprocessingoption = false;
    }

    $scope.displayAttrIcon = true;
    $scope.ReserveSplitChk = false;

    $scope.HandleClearAuditorRevCb = function () {
        //if ($scope.InitialMatterData.SelectedAuditor != $scope.MatterData.SelectedAuditor)
        $scope.MatterData.AuditorReviewed = false;
    }
    $scope.matterInfoSource = new kendo.data.DataSource({
        requestStart: claimGridProgressStartLoading,
        transport: {
            read: {
                url: getMatterInfoAPI,
                dataType: 'json',
                cache: false,
                async: true,
                data: {
                    matterId: _matterId,
                    firmId: _firmId,
                    useCache: true
                }
            }
        },
        requestEnd: function (e) {
            $scope.ParentCompanyName = e.response.ParentCompanyName;
            /////Check for Carrier customer
            $scope.CarrierCustomerInd = e.response.CarrierCustomerInd;
            $scope.LobReserverTypeValidationEnabled = (e.response.CheckIfReserveValidationApplied == -1 ? false : true)
            if (e.response.AccTypeCnt > 1)
                $scope.AccTypeCnt = false;
            _AllowMLFirmsFromDB = e.response.AllowMultipleFirmMatterInd.replace(/['"]+/g, '');
            //$scope.listViewTemplateSearchInfo = $("#templateSearchInfo").html();
            //$scope.listViewTemplateStatusInfo = $("#templateStatusInfo").html();
            //$scope.listViewTemplateClaimInfo = $("#templateClaimInfo").html();
            //$scope.listViewTemplateCountryInfo = $("#templateCountryInfo").html();
            //$scope.listViewTemplatePolicyInfo = $("#templatePolicyInfo").html();  
            $scope.IsSuperUserArch = e.response.IsSelectCompanyArch.toLowerCase() == 'true' ? true : false;
            $scope.ClaimInterfaceExists = e.response.claims_interface_exists_ind;
            $scope.RemainingDeductible = e.response.RemainingDeductible;
            localStorageService.add("UseParentDeductible", e.response.UseParentDeductible);
            e.response.MatterData.DivionAndOffice = $scope.MatterInfoSupportData.DivionAndOffice;
            $scope.divisionAndOfficeData = JSON.stringify(e.response.MatterData);
            $scope.MatterData = e.response.MatterData;
            localStorageService.add("ASTERISK_CLAIM_NO_EMAIL_SUBJECT", e.response.MatterData.ASTERISK_CLAIM_NO_EMAIL_SUBJECT);

            if ($scope.MatterData.MatterRateEffectiveDate == null || $scope.MatterData.MatterRateEffectiveDate == "")
                $scope.MatterData.MatterRateEffectiveDate = new Date();

            $scope.InitialMatterData = angular.copy($scope.MatterData);
            e.response.MatterStatusInfo.UnauditedExpenses = e.response.MatterStatusInfo.UnauditedExpenses == null ? 0.00 : e.response.MatterStatusInfo.UnauditedExpenses;
            e.response.MatterStatusInfo.UnauditedFees = e.response.MatterStatusInfo.UnauditedFees == null ? 0.00 : e.response.MatterStatusInfo.UnauditedFees;
            $scope.MatterStatusInfo = e.response.MatterStatusInfo;
            localStorageService.add("_firmId", $scope.MatterStatusInfo.FirmId);
            var isMatterStatusInfoNew = Object.keys($scope.MatterStatusInfo)
                .every(function (key) {
                    switch (key) {
                        // Change these to your actual property names
                        default:
                            return ($scope.MatterStatusInfo[key] == null) || ($scope.MatterStatusInfo[key] == 0) || ($scope.MatterStatusInfo[key] == '') || (typeof ($scope.MatterStatusInfo[key]) == 'object');
                    }
                });
            _matOccId = e.response.MatterOcc.MatterOccuranceId;
            localStorageService.add("_matOccId", _matOccId);
            localStorageService.add("_ClaimSplitInd", e.response.MatterOcc.ClaimSplitInd);
            localStorageService.add("_firmstatusid", e.response.MatterOcc.FirmStatusID);
            localStorageService.add("_matterstatus", e.response.MatterData.MatterStatus);
            $scope.firmStatus = e.response.MatterStatusInfo.Status;
            $scope.Matclosed = e.response.MatterData.MatterStatusID;
            commonLssService.updateFieldSettingsWithMatterInfo(e.response.MatterData.MatterId, e.response.MatterData.MatterStatusID);
            if (isMatterStatusInfoNew)
                $scope.MatterStatusInfo.ActitionCd = 'I';
            else
                $scope.MatterStatusInfo.ActitionCd = 'U';

            //$scope.IsSubrogationVisi = false;
            //if (IsSubrogationVisible.responseJSON) {
            //    $scope.IsSubrogationVisi = true;
            if ($scope.MatterStatusInfo.relTOSubrogationInd == 'T') { $scope.MatterStatusInfo.relTOSubrogationInd = true; }

            if ($scope.MatterStatusInfo.relTOSubrogationInd == 'F') { $scope.MatterStatusInfo.relTOSubrogationInd = false; }
            //}


            $scope.InitialMatterStatusInfo = angular.copy($scope.MatterStatusInfo);
            e.response.MatterClaimInfo.CountryDetails.Countries = $scope.MatterInfoSupportData.CountryDetails.Countries;
            $scope.MatterClaimInfo = e.response.MatterClaimInfo;
            $scope.InitialStrategyId = $scope.MatterClaimInfo.StrategyDetails.SelectedItem;
            $scope.InitialMatterClaimInfo = angular.copy($scope.MatterClaimInfo);

            e.response.MatterVenueInfo.CountryDetails.Countries = $scope.MatterInfoSupportData.CountryDetails.Countries;
            $scope.MatterVenueInfo = e.response.MatterVenueInfo;
            $scope.InitialMatterVenueInfo = angular.copy($scope.MatterVenueInfo);

            $scope.MatterPolicyInfo = e.response.MatterPolicyInfo;
            $scope.InitialMatterPolicyInfo = angular.copy($scope.MatterPolicyInfo);

            $scope.ClaimantsInfo = e.response.MatterClaimantsInfo;

            e.response.AddClaimantSupportData = $scope.MatterInfoSupportData.AddClaimantSupportData;
            $scope.AddClaimantSupportData = e.response.AddClaimantSupportData;
            $scope.MatterOcc = e.response.MatterOcc;
        },

        schema: {
            data: "",
            parse: function (response) {
                $scope.NonPanelDivInd = response.MatterData.Options.toUpperCase() == "NP";
                
                if ($scope.NonPanelDivInd) {
                    $scope.VisiblelblMiMatAssignedAuditor = true;
                    $scope.VisibleMiMatAssignedAuditor = true;
                    $scope.VisibleMiMatAuditorRev = true;
                    $scope.disableMiMatAssignedAuditor = false;
                    $scope.disableMiMatAuditorRev = false;
                    if (!EnableAssignedAuditorDd()) {
                        $scope.disableMiMatAssignedAuditor = true;
                    }
                    //if ($scope.MatterData.AuditorReviewed) {
                    //    $scope.MatterData.AuditorReviewed = true;
                    //    //MiMatAuditorRev.Attributes.Add("Value", drMat("auditor_reviewed_ind"))
                    //}
                    if (!EnableAuditorRevCb()) {
                        $scope.disableMiMatAuditorRev = true;
                    }
                }
                else {
                    $scope.VisiblelblMiMatAssignedAuditor = false;
                    $scope.VisibleMiMatAssignedAuditor = false;
                    $scope.VisibleMiMatAuditorRev = false;
                }
                if (response.MatterData.Options == "E") {
                    $scope.Option = "Ebilling";
                }
                else if (response.MatterData.Options == "NP") {
                    $scope.Option = "Ebilling";
                    $scope.OptionNP = "NP";

                } else {
                    $scope.Option = "ManagedMatter";
                    if (response.MatterData.ManagedMatterOptions != null) {
                        var managedlist = response.MatterData.ManagedMatterOptions.split('-');

                        if (managedlist[0] == 'L') {
                            $scope.Planning = true;
                            localStorageService.add("ICARequired", true);
                            $scope.PlanningDB = true;// for select processing option - cancel operation.

                        }
                        if (managedlist[1] == 'S') {
                            $scope.Staffing = true;
                            $scope.StaffingDB = true;
                            if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
                                $scope.displayAttrIcon = false;
                            }
                        }
                        if (managedlist[2] == 'B') {
                            $scope.Budgeting = true;
                            $scope.BudgetingDB = true;

                        }
                    }
                }
                $scope.CheckManaged();
                localStorageService.add("MatterType", $scope.Option);
                $scope.varStaffingStatus = GetStaffingPlanStatus(response.MatterData.MatterStatus);
                $scope.varBudgettingStatus = GetBudgettingPlanStatus();
                //added for get budget option 
                localStorageService.add("BudgetBycompanyMessage", $scope.Budgeting);
                $scope.PreExistingMatter = response.MatterData.PreExistingMatter;
                $scope.Vco = response.MatterData.Vco;
                $scope.rl2ParentCr = response.MatterData.rl2ParentCr;
                if (response.MatterData.CaseLevelId != response.MatterData.MatterId)
                    $scope.DisablePreExistingMatter = true;
                else
                    $scope.DisablePreExistingMatter = false;
                $scope.SensitiveClaim = response.MatterClaimInfo.SensitiveClaim;
                $scope.MatterTitle = $sce.trustAsHtml("<span  class='smallerText'>" + $scope.Labels.lblMatterTitle + ":</span>  <span  class='textheaderFormat'>" + response.MatterData.MatterId + "</span>  <span  class='smallerText'>| " + $scope.Labels.lblMatterName + ":</span> <span  class='textheaderFormat'>" + response.MatterData.MatterName + "</span> <span  class='smallerText'>| " + $scope.Labels.lblClaimNumber + ": </span><span  class='textheaderFormat'>" + response.MatterClaimInfo.ClaimNumber + "</span>");
                localStorageService.add("MatterName", response.MatterData.MatterName);
                localStorageService.add("ClaimNumber", response.MatterClaimInfo.ClaimNumber);
                localStorageService.add("ClaimRep", response.MatterClaimInfo.ClaimHandler);
                localStorageService.add("ClaimRepEmailID", response.MatterClaimInfo.ClaimHandlerId);
                sessionStorage.setItem("MatterName", response.MatterData.MatterName);
                sessionStorage.setItem("ClaimNumber", response.MatterClaimInfo.ClaimNumber);
                sessionStorage.setItem("ClaimRep", response.MatterClaimInfo.ClaimHandler);
                localStorageService.add("FirmName", response.MatterStatusInfo.Firm);
                localStorageService.add("_firmName", response.MatterStatusInfo.Firm);
                localStorageService.add("DivisionName", response.MatterData.DivisionName);
                $scope.StatusTitle = $sce.trustAsHtml("<span  class='smallerText'>" + $scope.Labels.LawFirmTitle + ":</span>  <span  class='textheaderFormat'>" + response.MatterStatusInfo.Firm + "</span>  <span  class='smallerText'>|  " + $scope.Labels.LawFirmStatus + ": </span> <span  class='textheaderFormat'>" + response.MatterStatusInfo.Status + "</span>");
                $scope.ClaimTitle = $sce.trustAsHtml("<span  class='smallerText'>" + $scope.Labels.ClaimNumberLbl + ": </span><span  class='textheaderFormat'>" + response.MatterClaimInfo.ClaimNumber + "</span>  <span  class='smallerText'>| " + $scope.Labels.lblClaimHandler + ": </span> <span  class='textheaderFormat'>" + response.MatterClaimInfo.ClaimHandler + "</span>");
                var countryName = '';
                angular.forEach(response.MatterVenueInfo.CountryDetails.Countries, function (value, key) {
                    if (response.MatterVenueInfo.CountryDetails.SelectedItem == value.CountryID) {
                        countryName = value.Country;
                    }
                });

                var JurisName = '';
                angular.forEach(response.MatterVenueInfo.JurisdictDetails.Jurisdictions, function (value, key) {
                    if (response.MatterVenueInfo.JurisdictDetails.SelectedItem == value.Code) {
                        JurisName = value.Description;
                    }
                });
                var JurisType = '';

                angular.forEach(response.MatterVenueInfo.JurisTypeDetails.JurisTypes, function (value, key) {
                    if (response.MatterVenueInfo.JurisTypeDetails.SelectedItem == value.Code) {
                        JurisType = value.Description;
                    }
                });
                $scope.CountryTitle = $sce.trustAsHtml("<span  class='smallerText'>" + $scope.Labels.lblCountry + ": </span><span  class='textheaderFormat'>" + countryName + "</span> <span  class='smallerText'>| " + $scope.Labels.lblJurisdiction + ":</span><span  class='textheaderFormat'> " + JurisName + "</span><span  class='smallerText'> | " + $scope.Labels.lblJurisType + ": </span><span  class='textheaderFormat'> " + JurisType + "</span>");

                $scope.PolicyTitle = $sce.trustAsHtml("<span  class='smallerText'>" + $scope.Labels.lblPolicyNumber + ": </span> <span  class='textheaderFormat'>" + response.MatterPolicyInfo.PolicyNumber + "</span> <span  class='smallerText'> | " + $scope.Labels.lblEffectiveDate + ": </span><span  class='textheaderFormat'>" + response.MatterPolicyInfo.EffectiveDate + "</span><span  class='smallerText'>| " + $scope.Labels.lblPolicyHolder + ": </span><span  class='textheaderFormat'>" + response.MatterPolicyInfo.PolicyHolder + "</span>");
                $scope.MiPolEffDt = response.MatterPolicyInfo.EffectiveDate;
                $scope.MiPolExpDt = response.MatterPolicyInfo.ExpirationDate;
                
                $scope.DateOfLoss = response.MatterClaimInfo.DateOfLoss;
                $scope.DateOfNotice = response.MatterClaimInfo.DateOfNotice;

                $scope.DateOfservice = response.MatterVenueInfo.DateofService;
                $scope.txtDateOfservice = response.MatterVenueInfo.DateofService;

                $scope.LitVenueKdCloseDiscovery = response.MatterVenueInfo.CloseDiscovery;
                $scope.LitVenueKdExpertCutoff = response.MatterVenueInfo.ExpertCutoff;
                $scope.LitVenueKdMotionCutoff = response.MatterVenueInfo.MotionCutoff;
                $scope.LitVenueKdTrial = response.MatterVenueInfo.Trial;
                $scope.rbProvider = response.MatterVenueInfo.PlaintiffIs;
                
                $scope.sourceClaimantsGrid = new kendo.data.DataSource({
                    data: response.MatterClaimantsInfo,
                    pageSize: matterGridOptions.pageable.pageSize
                });
                $scope.sourceClaimantsGrid.read();
                $scope.InitialSourceClaimantsGridData = angular.copy($scope.sourceClaimantsGrid.data());

                var existingPrimaryClaimant = response.MatterClaimantsInfo.filter(function (matterClaimantsInfo) {
                    return matterClaimantsInfo.PrimaryClaimant;
                });

                if ((response.MatterClaimantsInfo.length >= 1) && (existingPrimaryClaimant.length == 0)) {
                    $scope.sourceClaimantsGrid.data()[0].PrimaryClaimantInd = 'Yes';
                    $scope.sourceClaimantsGrid.data()[0].PrimaryClaimant = true;
                    $scope.sourceClaimantsGrid.options.data[0].PrimaryClaimantInd = "Yes";
                }
                if ($scope.sourceClaimantsGrid.data().length >= 1) {
                    var ClaimantPlaintiff = $filter('filter')($scope.sourceClaimantsGrid.data(), { 'PrimaryClaimant': true });
                    if (ClaimantPlaintiff.length > 0)
                        $scope.ClaimantPlaintiff = ClaimantPlaintiff[0].Claimant;

                }

                $scope.claimGrid.setDataSource($scope.sourceClaimantsGrid);
                $scope.claimGrid.refresh();

                //LSS-12277
                if ($scope.ParentCompanyName.trim().toUpperCase() === "ARCH") {
                    if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                        $scope.disablelobratecd = true;
                    }
                    else { $scope.disablelobratecd = false; }
                }

                //LSS-7078
                if ($scope.ParentCompanyName.toUpperCase().indexOf("SUNALLIANCE") >= 0)
                    var _claimInd = "Y";
                else if ($scope.ParentCompanyName.toUpperCase().indexOf("AIG") >= 0)
                    var _claimInd = "C";
                else {
                    var _claimInd = "N";
                    if ($scope.sourceClaimantsGrid.options.data.length > 0) {
                        var len = $scope.sourceClaimantsGrid.options.data.length;
                        for (i = 0; i < len; i++) {
                            if ($scope.sourceClaimantsGrid.options.data[i].PrimaryClaimantInd !== null) {
                                if ($scope.sourceClaimantsGrid.options.data[i].PrimaryClaimantInd === "Yes") {
                                    _claimInd = "Y";
                                    break;
                                }
                            }
                        }
                    }
                }
                localStorageService.add("_claimInd", _claimInd);

                //if (oMatOccDs.responseJSON !== undefined && oMatOccDs.responseJSON.CLSplit !== undefined) {
                //    if (oMatOccDs.responseJSON.CLSplit.length > 0) {
                //        localStorageService.add("_ClaimSplitInd", oMatOccDs.responseJSON.CLSplit[0].CLAIM_SPLIT_IND);
                //    }
                //}

                $scope.dataSourceClm = new kendo.data.DataSource({
                    data: response.AddClaimantSupportData.ClaimantCols,
                    async: true, cache: true, autoBind: false
                });

                $scope.dataSourceAcc = new kendo.data.DataSource({
                    data: response.AddClaimantSupportData.AccidentTypes,
                    async: true, cache: true, autoBind: false
                });
                $scope.dataSourceAcc.read();

                $scope.dataSourceSev = new kendo.data.DataSource({
                    data: response.AddClaimantSupportData.Severities,
                    async: true, cache: true, autoBind: false
                });

                $scope.dataSourceNtr = new kendo.data.DataSource({
                    data: response.AddClaimantSupportData.NatureOfInjuries,
                    async: true, cache: true, autoBind: false
                });

                $scope.sourceDivisionAndOffice = new kendo.data.DataSource({
                    data: response.MatterData.DivionAndOffice,
                    async: true, cache: true, autoBind: false
                });
                $scope.DivisionAndOfficeSelectedItem = response.MatterData.DivisionId + "/" + response.MatterData.DivisionOfficeId;

                $scope.sourceAttorneyType = new kendo.data.DataSource({
                    data: response.MatterStatusInfo.AttorneyTypes.Types,
                    async: true, cache: true, autoBind: false
                });
                $scope.AttorneyTypeSelectedItem = response.MatterStatusInfo.AttorneyTypes.SelectedItem == 0 ? '' : response.MatterStatusInfo.AttorneyTypes.SelectedItem;
                $scope.sourceLFOffice = new kendo.data.DataSource({
                    data: response.MatterStatusInfo.LFOffices.listLFOffice,
                    async: true, cache: true, autoBind: false
                });
                $scope.LFOfficeSelectedItem = response.MatterStatusInfo.LFOffices.SelectedItem;
                
                $scope.sourceCountry = new kendo.data.DataSource({
                    data: response.MatterClaimInfo.CountryDetails.Countries,
                    async: true, cache: true, autoBind: false
                });
                $scope.CountrySelectedItem = response.MatterClaimInfo.CountryDetails.SelectedItem;

                $scope.sourceState = new kendo.data.DataSource({
                    data: response.MatterClaimInfo.StateDetails.States,
                    async: true, cache: true, autoBind: false
                });
                $scope.StateSelectedItem = response.MatterClaimInfo.StateDetails.SelectedItem;

                $scope.sourceCounty = new kendo.data.DataSource({
                    data: response.MatterClaimInfo.CountyDetails.Counties,
                    async: true, cache: true, autoBind: false
                });
                $scope.CountySelectedItem = response.MatterClaimInfo.CountyDetails.SelectedItem;

                $scope.sourceClaimStatus = new kendo.data.DataSource({
                    data: response.MatterClaimInfo.ClaimStatusDetails.ClaimStatus,
                    async: true, cache: true, autoBind: false
                });
                $scope.ClaimStatusSelectedItem = response.MatterClaimInfo.ClaimStatusDetails.SelectedItem;

                $scope.sourceStrategyData = new kendo.data.DataSource({
                    data: response.MatterClaimInfo.StrategyDetails.Strategies,
                    async: true, cache: true, autoBind: false
                });
                $scope.StrategySelectedItem = response.MatterClaimInfo.StrategyDetails.SelectedItem;

                $scope.sourceVenueCountry = new kendo.data.DataSource({
                    data: response.MatterVenueInfo.CountryDetails.Countries,
                    async: true, cache: true, autoBind: false
                });
                if ($scope.SetJuriLossLoc == "Y" && $scope.CountrySelectedItem == "")
                    $scope.VenueCountrySelectedItem = "";
                else
                    $scope.VenueCountrySelectedItem = response.MatterVenueInfo.CountryDetails.SelectedItem;

                $scope.sourceJurisdiction = new kendo.data.DataSource({
                    data: response.MatterVenueInfo.JurisTypeDetails.JurisTypes,
                    async: true, cache: true, autoBind: false
                });

                $scope.JurisdictionSelectedItem = response.MatterVenueInfo.JurisTypeDetails.SelectedItem;

                $scope.sourceVenueState = new kendo.data.DataSource({
                    data: response.MatterVenueInfo.StateProvDetails.States,
                    async: true, cache: true, autoBind: false
                });
                $scope.VenueStateSelectedItem = response.MatterVenueInfo.StateProvDetails.SelectedItem;

                $scope.sourceDistricts = new kendo.data.DataSource({
                    data: response.MatterVenueInfo.DistrictDetails.Districts,
                    async: true, cache: true, autoBind: false
                });
                $scope.DistrictsSelectedItem = response.MatterVenueInfo.DistrictDetails.SelectedItem;

                $scope.sourceVenueCounty = new kendo.data.DataSource({
                    data: response.MatterVenueInfo.CountyDetails.Counties,
                    async: true, cache: true, autoBind: false
                });
                $scope.VenueCountySelectedItem = response.MatterVenueInfo.CountyDetails.SelectedItem;

                $scope.sourceJurisType = new kendo.data.DataSource({
                    data: response.MatterVenueInfo.JurisdictDetails.Jurisdictions,
                    async: true, cache: true, autoBind: false
                });
                $scope.JurisdictionSelectedItem = response.MatterVenueInfo.JurisTypeDetails.SelectedItem;
                $scope.JurisTypesAll = response.MatterVenueInfo.JurisTypeDetails.JurisTypes;
                $scope.JurisType = $filter('filter')($scope.JurisTypesAll, { 'JurisType': $scope.JurisdictionSelectedItem });

                if ($scope.JurisdictionSelectedItem !== '') {

                    $scope.JurisType.unshift({ "Code": "", "Description": "" });
                    $scope.sourceJurisdiction = new kendo.data.DataSource({
                        data: $scope.JurisType,
                        async: true, cache: true, autoBind: false
                    });
                }

                $scope.JurisTypeSelectedItem = response.MatterVenueInfo.JurisdictDetails.SelectedItem;

                $scope.sourceCourts = new kendo.data.DataSource({
                    data: response.MatterVenueInfo.CourtDetails.Courts,
                    async: true, cache: true, autoBind: false
                });
                $scope.CourtsSelectedItem = response.MatterVenueInfo.CourtDetails.SelectedItem;

                $scope.sourceLineOfBusiness = new kendo.data.DataSource({
                    data: response.MatterPolicyInfo.LineOfBusinessDetails.LineOfBusiness,
                    async: true, cache: true, autoBind: false
                });
                $scope.LOBSelectedItem = response.MatterPolicyInfo.LineOfBusinessDetails.SelectedItem;

                //rajnarayananv
                $scope.sourceCatastropheCode = new kendo.data.DataSource({
                    data: response.MatterData.CatastropheCodeDetails.CatastropheCode,
                    async: true, cache: true, autoBind: false
                });
                $scope.CatastropheCodeSelectedItem = response.MatterData.CatastropheCodeDetails.SelectedItem;

                $scope.sourceUnderwritingDivisions = new kendo.data.DataSource({
                    data: response.MatterPolicyInfo.UnderwritingDivDetails.UnderwritingDivisions,
                    async: true, cache: true, autoBind: false
                });
                $scope.UnderwritingDivisionsSelectedItem = response.MatterPolicyInfo.UnderwritingDivDetails.SelectedItem;
                if ($("#coverageGrid").data("kendoGrid") != null)
                    $("#coverageGrid").data("kendoGrid").dataSource.read();
                if (response.MatterPolicyInfo.ProgramNameDetails.ProgramNames.length > 0 && response.MatterPolicyInfo.ProgramNameDetails.ProgramNames[0].ProgramName == "") {
                    response.MatterPolicyInfo.ProgramNameDetails.ProgramNames.shift();
                }

                $scope.sourceProgramNames = new kendo.data.DataSource({
                    data: response.MatterPolicyInfo.ProgramNameDetails.ProgramNames,
                    async: true, cache: true, autoBind: false
                });
                if (response.MatterPolicyInfo.ProgramNameDetails.ProgramNames.length == 1 && response.MatterPolicyInfo.ProgramNameDetails.ProgramNames[0].ProgramName == "Not Applicable" && response.MatterPolicyInfo.ProgramNameDetails.ProgramNames[0].ProgramNameId == "1") {
                    $scope.ProgramNamesSelectedItem = response.MatterPolicyInfo.ProgramNameDetails.ProgramNames[0].ProgramNameId;
                }
                else {
                    $scope.ProgramNamesSelectedItem = response.MatterPolicyInfo.ProgramNameDetails.SelectedItem;
                }

                $scope.menuBarData = $scope.GetMenuData(response.MatterMenuGroups.MenuGroupList);
                _matterstatus = response.MatterData.MatterStatus;

                $scope.FirmSelected = response.MatterStatusInfo.Firm === '' ? false : true;
                $scope.varPlanningStatus = GetLitigationPlanStatus();
                if (_matterstatus == "Closed")
                    $scope.isclosematter = false;
                localStorageService.add("MatterStatus", _matterstatus);
                localStorageService.add("MatterName", response.MatterData.MatterName);
                localStorageService.add("ClaimNumber", response.MatterClaimInfo.ClaimNumber);
                localStorageService.add("LeadAttorney", response.MatterStatusInfo.LeadAttorney);
                localStorageService.add("FirmContactEmail", response.MatterStatusInfo.FirmContactEmail);
                localStorageService.add("LeadAttorneyEmail", response.MatterStatusInfo.LeadAttorneyEmail);
                localStorageService.add("LeadAttorneyId", $scope.MatterStatusInfo.LeadAttorneyId);
                $scope.ClaimantProvider = response.MatterVenueInfo.Provider;
                $timeout($scope.PageContentLoaded);
                return response;
            },
            model: {
                id: "MatterData.MatterName",
                fields: {
                    MatterName: "MatterData.MatterName",
                    MatterEffectiveDate: "MatterData.MatterEffectiveDate",
                    MatterClosedDate: "MatterData.MatterClosedDate",
                    MatterStatus: "MatterData.MatterStatus",
                    CaseLevelId: "MatterData.CaseLevelId",
                    Options: "MatterData.Options",
                    DivisionAndOffice: "MatterData.DivionAndOffice",
                    DivisionId: "MatterData.DivisionId",
                    DivisionOfficeId: "MatterData.DivisionOfficeId",
                    PreExistingMatter: {
                        type: "boolean"
                    },
                    Vco: {
                        type: "boolean"
                    },
                    rl2ParentCr: {
                        type: "boolean"
                    },
                    MatterFirm: "MatterStatusInfo.Firm",
                    Office: "MatterStatusInfo.Office",
                    Contact: "MatterStatusInfo.Contact",
                    LeadAttorney: "MatterStatusInfo.LeadAttorney",
                    LawfirmCaseNumber: "MatterStatusInfo.LawfirmCaseNumber",
                    UnauditedFees: "MatterStatusInfo.UnauditedFees",
                    StatusStatus: "MatterStatusInfo.Status",
                    DateAssigned: "MatterStatusInfo.DateAssigned",
                    DateAcceptedDeclined: "MatterStatusInfo.DateAcceptedDeclined",
                    AttorneyType: "MatterStatusInfo.AttorneyType",
                    UnauditedExpenses: "MatterStatusInfo.UnauditedExpenses",
                    ClaimNumber: "MatterClaimInfo.ClaimNumber",
                    ClaimHandler: "MatterClaimInfo.ClaimHandler",
                    ReferenceId: "MatterClaimInfo.ReferenceId",
                    Country: "MatterClaimInfo.Country",
                    State: "MatterClaimInfo.State",
                    LossCity: "MatterClaimInfo.LossCity",
                    County: "MatterClaimInfo.County",
                    DescriptionDescription: "MatterClaimInfo.Description",
                    PotentialThirdParties: "MatterClaimInfo.PotentialThirdParties",
                    DateOfLoss: "MatterClaimInfo.DateOfLoss",
                    DateOfNotice: "MatterClaimInfo.DateOfNotice",
                    Share: "MatterClaimInfo.Share",
                    ClaimHandlerSec: "MatterClaimInfo.ClaimHandlerSec",
                    ClaimSupervisor: "MatterClaimInfo.ClaimSupervisor",
                    ClaimSupervisorSec: "MatterClaimInfo.ClaimSupervisorSec",
                    ClaimManager: "MatterClaimInfo.ClaimManager",
                    ClaimManagerSec: "MatterClaimInfo.ClaimManagerSec",
                    ClaimStatus: "MatterClaimInfo.ClaimStatus",
                    ClaimDept: "MatterClaimInfo.ClaimDept",
                    LitVenueCountry: "MatterVenueInfo.Country",
                    LitVenueAdrType: "MatterVenueInfo.JurisType",
                    LitVenueState: "MatterVenueInfo.StateProv",
                    LitVenueFedDistrict: "MatterVenueInfo.District",
                    LitVenueCounty: "MatterVenueInfo.County",
                    LitVenueDefendants: "MatterVenueInfo.Defendants",
                    rbProvider: "MatterVenueInfo.PlaintiffIs",
                    LitVenuePlaintiff: "MatterVenueInfo.Plaintiff",
                    LitVenueJurisdiction: "MatterVenueInfo.Jurisdiction",
                    LitVenueCourt: "MatterVenueInfo.Court",
                    LitVenueJudge: "MatterVenueInfo.Judge",
                    LitVenueDocketNumber: "MatterVenueInfo.DocketNo",
                    LitVenueCaption: "MatterVenueInfo.Caption",
                    MiMatNFActions: "MatterVenueInfo.NfActions",
                    LitVenueProvider: "MatterVenueInfo.Provider",
                    LitVenueKdCloseDiscovery: "MatterVenueInfo.CloseDiscovery",
                    LitVenueKdExpertCutoff: "MatterVenueInfo.ExpertCutoff",
                    LitVenueKdMotionCutoff: "MatterVenueInfo.MotionCutoff",
                    LitVenueKdTrial: "MatterVenueInfo.Trial",
                    indexnoText: "MatterVenueInfo.IndexNo",
                    nsfnoText: "MatterVenueInfo.NsfNo",
                    MiMatRefId: "MatterVenueInfo.MatterRefId",
                    txtDateOfservice: "MatterVenueInfo.DateofService",
                    MiPolNumber: "MatterPolicyInfo.PolicyNumber",
                    MiPolLimits: "MatterPolicyInfo.Limits",
                    MiPolUwd: "MatterPolicyInfo.UnderwritingDivision",
                    MiPolEffDt: "MatterPolicyInfo.EffectiveDate",
                    MiPolExpDt: "MatterPolicyInfo.ExpirationDate",
                    MiPolAgtNumber: "MatterPolicyInfo.AgentNumber",
                    MiPolHolder: "MatterPolicyInfo.PolicyHolder",
                    MiPolContact: "MatterPolicyInfo.PolicyContact",
                    MiPolLob: "MatterPolicyInfo.LineOfBusiness",
                    CatastropheCode: "MatterData.CatastropheCode", //rajnarayananv  MatterData.CatastropheCodeDetails
                    MiPolProg: "MatterPolicyInfo.ProgramNames",
                    Claimant: "MatterClaimantsInfo.Claimant",
                    Status: "MatterClaimantsInfo.Status",
                    PrimaryClaimant: "MatterClaimantsInfo.PrimaryClaimant",
                    PrimaryClaimantInd: "MatterClaimantsInfo.PrimaryClaimantInd",
                    SpecialityName: "MatterClaimantsInfo.SpecialityName",
                    TotalSpecials: "MatterClaimantsInfo.TotalSpecials",
                    ClaimantRef: "MatterClaimantsInfo.ClaimantRef",
                    ProvidedBy: "MatterClaimantsInfo.ProvidedBy",
                    TotalWageLoss: "MatterClaimantsInfo.TotalWageLoss",
                    OpposingLawFirm: "MatterClaimantsInfo.OpposingLawFirm",
                    OpposingCounsel: "MatterClaimantsInfo.OpposingCounsel",
                    FileNos: "MatterClaimantsInfo.FileNos",
                    Description: "MatterClaimantsInfo.Description"
                }
            }
        }
    });



    function ObjectToCommaDelimetString(Objects) {
        var SparatedString = '';
        if (Objects != null) {
            angular.forEach(Objects, function (value, key) {
                SparatedString = SparatedString + "\n" + value.NAME;
            });
            return SparatedString.slice(1);
        }
    }
    $scope.PlaintiffChange = function () {
        if ($("#claimant")[0].checked) {
            $('#LitVenuePlaintiff').text($scope.ClaimantPlaintiff);
        }
        else {
            $('#LitVenuePlaintiff').text(ObjectToCommaDelimetString($scope.ClaimantProvider));
        }

    }

    
    $scope.refreshClaimantsInfoSource = new kendo.data.DataSource({
        requestStart: claimGridProgressStartLoading,
        transport: {
            read: {
                url: getMatterClaimantsInfoAPI,
                dataType: 'json', async: true,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    matterId: _matterId
                }
            }
        },
        requestEnd: function (e) {
            $scope.ClaimantsInfo = e.response;
        }, autoBind: false,
        schema: {
            data: "",
            parse: function (response) {
                $scope.sourceClaimantsGrid = new kendo.data.DataSource({
                    data: response,
                    pageSize: matterGridOptions.pageable.pageSize
                });
                $scope.sourceClaimantsGrid.read();
                $scope.InitialSourceClaimantsGridData = angular.copy($scope.sourceClaimantsGrid.data());
                
                var existingPrimaryClaimant = response.filter(function (matterClaimantsInfo) {
                    return matterClaimantsInfo.PrimaryClaimant;
                });
                
                if ((response.length >= 1) && (existingPrimaryClaimant.length == 0)) {
                    $scope.sourceClaimantsGrid.data()[0].PrimaryClaimantInd = 'Yes';
                    $scope.sourceClaimantsGrid.data()[0].PrimaryClaimant = true;
                    $scope.sourceClaimantsGrid.options.data[0].PrimaryClaimantInd == "Yes";
                }

                $scope.claimGrid.setDataSource($scope.sourceClaimantsGrid);
                $scope.claimGrid.refresh();
                if ($scope.sourceClaimantsGrid.data().length >= 1) {
                    var ClaimantPlaintiff = $filter('filter')($scope.sourceClaimantsGrid.data(), { 'PrimaryClaimant': true });
                    if (ClaimantPlaintiff.length > 0)
                        $scope.ClaimantPlaintiff = ClaimantPlaintiff[0].Claimant;
                    else {
                        $scope.ClaimantPlaintiff = "";
                    }
                }
                else {
                    $scope.ClaimantPlaintiff = "";
                }
                
                if ($("#claimant")[0].checked) {
                    $('#LitVenuePlaintiff').text($scope.ClaimantPlaintiff);
                } else {
                    $('#LitVenuePlaintiff').text(ObjectToCommaDelimetString($scope.ClaimantProvider));
                }

                if (typeof $('.exportMenuTarget-claimGrid') === 'undefined' || $('.exportMenuTarget-claimGrid').length === 0) {
                    commonLssService.CheckGrid('ClaimantPanelGridExport', 'claimGrid');
                }


                claimGridProgressStopLoading();
                //LSS-7078
                if ($scope.ParentCompanyName.toUpperCase().indexOf("SUNALLIANCE") >= 0)
                    var _claimInd = "Y";
                else if ($scope.ParentCompanyName.toUpperCase().indexOf("AIG") >= 0)
                    var _claimInd = "C";
                else {
                    var _claimInd = "N";
                    if ($scope.sourceClaimantsGrid.options.data.length > 0) {
                        var len = $scope.sourceClaimantsGrid.options.data.length;
                        for (i = 0; i < len; i++) {
                            if ($scope.sourceClaimantsGrid.options.data[i].PrimaryClaimantInd !== null) {
                                if ($scope.sourceClaimantsGrid.options.data[i].PrimaryClaimantInd === "Yes") {
                                    _claimInd = "Y";
                                    break;
                                }
                            }
                        }
                    }
                }
                localStorageService.add("_claimInd", _claimInd);

                return response;
            },
            model: {
                id: "Claimant",
                fields: {
                    Claimant: "Claimant",
                    Status: "Status",
                    PrimaryClaimant: "PrimaryClaimant",
                    PrimaryClaimantInd: "PrimaryClaimantInd",
                    SpecialityName: "SpecialityName",
                    TotalSpecials: "TotalSpecials",
                    ClaimantRef: "ClaimantRef",
                    ProvidedBy: "ProvidedBy",
                    TotalWageLoss: "TotalWageLoss",
                    OpposingLawFirm: "OpposingLawFirm",
                    OpposingCounsel: "OpposingCounsel",
                    FileNos: "FileNos",
                    Description: "Description"
                }
            }
        }
    });

    $scope.DivisionAndOfficeComboBoxOnSelect = function (e) {
        var divAndOfficeArr = this.dataItem(e.item.index()).DivAndOfficeId.split("/");
        $scope.MatterData.DivisionId = divAndOfficeArr[0];
        $scope.MatterData.DivisionOfficeId = divAndOfficeArr[1];

        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }



    $scope.LFOfficeComboBoxOnSelect = function (e) {
        $scope.MatterStatusInfo.LFOffices.SelectedItem = this.dataItem(e.item.index()).OfficeId;
        $scope.MatterStatusInfo.OfficeId = this.dataItem(e.item.index()).OfficeId;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }


    $scope.AttorneyTypeComboBoxOnSelectInitialMatterStatusInfo = function (e) {
        $scope.MatterStatusInfo.AttorneyTypes.SelectedItem = this.dataItem(e.item.index()).Id;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.LossCountryComboBoxOnSelect = function (e) {
        $scope.MatterClaimInfo.CountryDetails.SelectedItem = this.dataItem(e.item.index()).CountryID;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.LossStateComboBoxOnSelect = function (e) {
        $scope.MatterClaimInfo.StateDetails.SelectedItem = this.dataItem(e.item.index()).StateId;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.LossCountyComboBoxOnSelect = function (e) {
        $scope.MatterClaimInfo.CountyDetails.SelectedItem = this.dataItem(e.item.index()).Id;
        $scope.LitScanCountyValue = $('#LitVenueCounty').data("kendoComboBox").value();
        if ($scope.LitScanCountyValue == "") {
            $scope.VenueCountySelectedItem = "";
        }

        if ($scope.SetJuriLossLoc == "Y" && ($scope.VenueCountySelectedItem == "" || $scope.VenueCountySelectedItem == null)) {
            $scope.VenueCountySelectedItem = this.dataItem(e.item.index()).Id;
            var venueCountyCtrl = $('#LitVenueCounty').data("kendoComboBox");
            if ((venueCountyCtrl !== undefined) && (venueCountyCtrl !== null)) {

                venueCountyCtrl.select(function (dataItem) {
                    return dataItem.Id === $scope.VenueCountySelectedItem;
                });
                venueCountyCtrl.trigger('select');
            }
        }
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.ClaimStatusComboBoxOnSelect = function (e) {
        $scope.MatterClaimInfo.ClaimStatusDetails.SelectedItem = this.dataItem(e.item.index()).Code;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.StrategyComboBoxOnSelect = function (e) {
        $scope.SendStrategyEmail = false;
        $scope.MatterClaimInfo.StrategyDetails.SelectedItem = this.dataItem(e.item.index()).StrategyId;
        if ($scope.InitialStrategyId != $scope.MatterClaimInfo.StrategyDetails.SelectedItem && $scope.ParentCompanyName.trim().toUpperCase() === "SWYFFT") {
            $scope.SendStrategyEmail = true;
        }
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UWDComboBoxOnSelect = function (e) {
        $scope.MatterPolicyInfo.UnderwritingDivDetails.SelectedItem = this.dataItem(e.item.index()).DivisionCode;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.LobComboBoxOnSelect = function (e) {
        $scope.MatterPolicyInfo.LineOfBusinessDetails.SelectedItem = this.dataItem(e.item.index()).Code;
        if ($scope.LobReserverTypeValidationEnabled) {
            if (this.dataItem(e.item.index()).Code != '') {
                showLssNotification('Info', "Please make sure that you have selected valid combination of Line of Business, Reserve Type, Claim Unit and V.Co.", 'error');
            }
        }

        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.CatastropheCodeComboBoxOnSelect = function (e) {
        $scope.MatterData.CatastropheCodeDetails.SelectedItem = this.dataItem(e.item.index()).Code;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.ProgComboBoxOnSelect = function (e) {
        $scope.MatterPolicyInfo.ProgramNameDetails.SelectedItem = this.dataItem(e.item.index()).ProgramNameId;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.VenueCountryComboBoxOnSelect = function (e) {
        if (typeof e.item === 'undefined')
            $scope.MatterVenueInfo.CountryDetails.SelectedItem = $scope.VenueCountrySelectedItem;
        else
            $scope.MatterVenueInfo.CountryDetails.SelectedItem = this.dataItem(e.item.index()).CountryID;
        $scope.sourceJurisType = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getJurisdictionsAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        countryCode: $scope.MatterVenueInfo.CountryDetails.SelectedItem
                    }
                }
            },
            async: true, cache: true, autoBind: false
        });
        $scope.sourceJurisType.read();
        let litVenueJurisdiction = $('#LitVenueJurisdiction').data("kendoComboBox");
        litVenueJurisdiction.select(0);
        let litVenueJurisType = $('#LitVenueJurisType').data("kendoComboBox");
        litVenueJurisType.select(0);
        litVenueJurisType.enable(false);
        $scope.sourceVenueState = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getStatesAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        countryCode: $scope.MatterVenueInfo.CountryDetails.SelectedItem
                    }
                }
            },
            async: true, cache: true, autoBind: false
        });
        $scope.sourceVenueState.read();
        let litVenueState = $('#LitVenueState').data("kendoComboBox");
        litVenueState.select(0);
        let litVenueFedDistrict = $('#LitVenueFedDistrict').data("kendoComboBox");
        litVenueFedDistrict.select(0);
        let litVenueCounty = $('#LitVenueCounty').data("kendoComboBox");
        litVenueCounty.select(0);
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        };
    }

    $scope.VenueJurisTypeComboBoxOnSelect = function (e) {
        $scope.MatterVenueInfo.JurisTypeDetails.SelectedItem = this.dataItem(e.item.index()).Code;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.VenueStateComboBoxOnSelect = function (e) {
        if (typeof e.item === 'undefined')
            $scope.MatterVenueInfo.StateProvDetails.SelectedItem = $scope.VenueStateSelectedItem;
        else
            $scope.MatterVenueInfo.StateProvDetails.SelectedItem = this.dataItem(e.item.index()).StateId;
        $scope.sourceDistricts = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getMatterDistrictsAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        stateCode: $scope.MatterVenueInfo.StateProvDetails.SelectedItem,
                    }
                }
            },
            async: true, cache: true, autoBind: false
        });
        $scope.sourceDistricts.read();
        let litVenueFedDistrict = $('#LitVenueFedDistrict').data("kendoComboBox");
        litVenueFedDistrict.select(0);

        $scope.sourceVenueCounty = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getMatterCountyAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        stateCode: $scope.MatterVenueInfo.StateProvDetails.SelectedItem,
                    }
                }
            },
            async: true, cache: true, autoBind: false
        });

        $scope.sourceVenueCounty.read();
        let litVenueCounty = $('#LitVenueCounty').data("kendoComboBox");
        litVenueCounty.select(0);

        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.VenueFedDistrictComboBoxOnSelect = function (e) {
        $scope.MatterVenueInfo.DistrictDetails.SelectedItem = this.dataItem(e.item.index()).Id;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.VenueCountyComboBoxOnSelect = function (e) {
        if (typeof e.item === 'undefined')
            $scope.MatterVenueInfo.CountyDetails.SelectedItem = $scope.VenueCountySelectedItem;
        else
            $scope.MatterVenueInfo.CountyDetails.SelectedItem = this.dataItem(e.item.index()).Id;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.VenueJurisdictionComboBoxOnSelect = function (e) {
        $scope.MatterVenueInfo.JurisdictDetails.SelectedItem = this.dataItem(e.item.index()).Code;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.VenueCourtComboBoxOnSelect = function (e) {
        $scope.MatterVenueInfo.CourtDetails.SelectedItem = this.dataItem(e.item.index()).Id;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    if (MenuFlag == 0) {
        $scope.GetMenuData = function (data) {
            //$scope.MenuLabels = GetScreenLocalizationLabels("MatterInformationMenu");
            MenuFlag = 1;
            $.ajax({
                url: matterInfoIconConfig,
                async: false,
                success: function (IconsInfo) {
                    $scope.MenuLabels = commonLssService.getCurrentLabels();

                    var iconsInfo;
                    if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') { iconsInfo = IconsInfo[0].Icons; }
                    else {
                        iconsInfo = IconsInfo[1].Icons;
                    }

                    for (var i = 0; i < data.length; i++) {
                        switch (data[i].groupId) {
                            case "Group1":
                                data[i].groupId = $scope.MenuLabels.Group1;
                                break;
                            case "Group2":
                                data[i].groupId = $scope.MenuLabels.Group2;
                                break;
                            case "Group3":
                                data[i].groupId = $scope.MenuLabels.Group3;
                                break;
                            case "Group4":
                                data[i].groupId = $scope.MenuLabels.Group4;
                                break;
                            case "Group5":
                                data[i].groupId = $scope.MenuLabels.Group5;
                                break;
                        }
                        for (var j = 0; j < data[i].MenuItems.length; j++) {

                            switch (data[i].MenuItems[j].HtmlName) {
                                case "SaveMatter":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.SaveMatter;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.SaveMatter;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "CloneMatter":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.CloneMatter;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.CloneMatter;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "AssignMatter":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.AssignMatter;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.AssignMatter;
                                        //if (oMatOccDs.responseJSON.Mat[0].firm_status_id == "3") {
                                        if (localStorageService.get("_ClaimSplitInd") == "3") {
                                            data[i].MenuItems[j].isVisible = false;
                                        }
                                        else {
                                            data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        }

                                        break;
                                    }
                                case "ReopenMatter":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.ReopenMatter;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.ReopenMatter;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "CloseMatter":
                                    {
                                        // data[i].MenuItems[j].DisplayName = $scope.MenuLabels.CloseMatter;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.CloseMatter;
                                        if ($scope.ParentCompanyName.trim().toUpperCase() === "ARCH") {
                                            if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
                                                data[i].MenuItems[j].isVisible = true;
                                            } else { data[i].MenuItems[j].isVisible = false; }
                                        }
                                        else {
                                            data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        }
                                        break;
                                    }
                                case "ClaimSplit":
                                    {
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.SplitMatter;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "AddClaimant":
                                    {
                                        data[i].MenuItems[j].isVisible = false;
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.AddClaimant;
                                        //data[i].MenuItems[j].ToolTip = $scope.MenuLabels.AddClaimant;
                                        break;
                                    }
                                case "Notes":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.AddNotes;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.AddNotes;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "Calendar":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.Calendar;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.Calendar;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "DocumentManagement":
                                    {
                                        // data[i].MenuItems[j].DisplayName = $scope.MenuLabels.DocumentManagement;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.DocumentManagement;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "MatterDirectory":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.MatterDirectory;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.MatterDirectory;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "CaseAssesment":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.CaseAssesment;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.CaseAssesment;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "Staffing":
                                    {
                                        if (_CompanyTypeCode == "L") {
                                            //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.Staffing;
                                            data[i].MenuItems[j].ToolTip = $scope.MenuLabels.Staffing;
                                            data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        }
                                        else if (_CompanyTypeCode == "D") {
                                            // data[i].MenuItems[j].DisplayName = $scope.MenuLabels.ReviewStaffing;
                                            data[i].MenuItems[j].ToolTip = $scope.MenuLabels.ReviewStaffing;
                                            data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        }
                                        break;
                                    }
                                case "Budget":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.Budget;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.Budget;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "BudgetByCompany":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.BudgetByCompany;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.BudgetByCompany;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "ClaimDepartment":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.ClaimDepartment;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.ClaimDepartment;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "DamageAssesment":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.DamageAssesment;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.DamageAssesment;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "ApproachTrailRpt":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.ApproachTrailRpt;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.ApproachTrailRpt;
                                        //LSS - 8708 Begin
                                        if ($scope.ParentCompanyName.includes("Intact"))
                                            data[i].MenuItems[j].isVisible = false;
                                        else   //LSS - 8708 End
                                            data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "InterimRpt":
                                    {
                                        // data[i].MenuItems[j].DisplayName = $scope.MenuLabels.CounselEvaluation;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.CounselEvaluation;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "SettlementStatus":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.SettlementStatus;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.SettlementStatus;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "Disposition":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.Disposition;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.Disposition;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "AttorneyRating":
                                    {
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.AttorneyRating;
                                        if (data[i].MenuItems[j].isDisabled == true) {
                                            if (_popupIndicator == "ATTRating") {
                                                localStorageService.add("EventTypeId", null);
                                                localStorageService.add("PanelId", null);
                                            }
                                        }
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "Reports":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.Reports;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.Reports;
                                        data[i].MenuItems[j].isVisible = false; //data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "MatterSummary":
                                    {
                                        // data[i].MenuItems[j].DisplayName = $scope.MenuLabels.MatterSummary;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.MatterSummary;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "Return":
                                    {
                                        //data[i].MenuItems[j].DisplayName = $scope.MenuLabels.Return;
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.Return;
                                        if (localStorageService.get("MSearchCount") <= 1) {
                                            data[i].MenuItems[j].isVisible = false;
                                        }
                                        else {
                                            data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        }
                                        break;
                                    }
                                case "SharePctHistory":
                                    {
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.MATN_SharePercent;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "ClonedMatterDeductible": {
                                    data[i].MenuItems[j].ToolTip = $scope.MenuLabels.MATN_ClonedMatterDed;
                                    data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                    break;
                                }
                                case "ErosionHistory": {
                                    data[i].MenuItems[j].ToolTip = $scope.MenuLabels.MATN_ErosionHistory;
                                    data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                    break;
                                }
                                case "LitigationScan":
                                    {
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.LitigationScan;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "TimekeeperSummary":
                                    {
                                        data[i].MenuItems[j].ToolTip = $scope.MenuLabels.TimekeeperSummary;
                                        data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        break;
                                    }
                                case "Deposition":
                                    {
                                        if ($scope.ShowDepositionOnMIP == 'N' || $scope.CompanyTypeCode == 'L') {
                                            data[i].MenuItems[j].isVisible = false;
                                        }
                                        else {
                                            data[i].MenuItems[j].ToolTip = $scope.MenuLabels.Deposition;
                                            data[i].MenuItems[j].isVisible = data[i].MenuItems[j].isVisible;
                                        }
                                        break;
                                    }
                            }

                            if (data[i].MenuItems[j] !== undefined) {
                                if (data[i].MenuItems[j].isDisabled == false)
                                    data[i].MenuItems[j].className = "menubar-btn-small";
                                else {
                                    data[i].MenuItems[j].className = "menubar-btn-disabled";
                                    //$scope.isclosematter = false;
                                }
                            }
                        }
                    }

                    $scope.CheckForForwarding();
                }
            });
            return data;
        }
    }

    $scope.IsIconVisible = function (iconsInfo, htmlName) {
        var icon = $.grep(iconsInfo, function (e) { return e.Title == htmlName; });
        if (icon && icon.length > 0) {
            return icon[0].Visible;
        }
    }

    $scope.AttorneyTypeComboBoxOnSelect = function () {
        //$scope.MatterStatusInfo.FirmId
        if ($scope.MatterStatusInfo.FirmId == 0) {
            $scope.Labels.lblAttorneyTypeMsg
            bootbox.alert({ message: $scope.Labels.lblAttorneyTypeMsg, title: $scope.Labels.LegalSolutionsSuite });
            // showLssNotification('Info', "Attorney type will not be save without selecting the firm.", 'Warning');
        }
    }

    $scope.AttorneyComboBoxOnChange = function () {
        var AttorneytComboBox = $('#AttorneyTypeCtrl').data("kendoComboBox");
        var Attorneyvalue = AttorneytComboBox.value();
        if (typeof AttorneytComboBox.selectedIndex === 'undefined' || AttorneytComboBox.selectedIndex === -1) {
            Attorneyvalue = "";
            bootbox.alert({ message: "Invalid AttorneyType", title: $scope.Labels.LegalSolutionsSuite });
            return;
        }
    }

    $scope.PageContentLoaded = function () {
        $('#LitVenueState').data("kendoComboBox").bind("change", $scope.LitVenueStateComboBoxOnChange);
        $('#LitVenueJurisdiction').data("kendoComboBox").bind("change", $scope.LitVenueJurisdictionComboBoxOnChange);
        if ($scope.rbProvider === false) {
            $('#LitVenuePlaintiff').text($scope.ClaimantPlaintiff);
        }
        else {
            $('#LitVenuePlaintiff').text(ObjectToCommaDelimetString($scope.ClaimantProvider));
        }

        validator = $("#SearchInfo").kendoValidator().data("kendoValidator");
        var divisionAndOfficeCtrl = $('#DivisionAndOffice').data("kendoComboBox");
        if ((divisionAndOfficeCtrl !== undefined) && (divisionAndOfficeCtrl !== null)) {
            divisionAndOfficeCtrl.select(function (dataItem) {
                return dataItem.DivAndOfficeId.indexOf($scope.DivisionAndOfficeSelectedItem + "/") >= 0;
            });
            divisionAndOfficeCtrl.bind('select', $scope.DivisionAndOfficeComboBoxOnSelect);
        }

        if ($scope.CompanyTypeCode == 'L') {
            $("#LawfirmBtn").removeClass("lookupBtn k-button").addClass("lookupBtn ng-hide");
        }

        if (_AllowMLFirms == "") {
            _AllowMLFirms = _AllowMLFirmsFromDB;
        }

        if (_AllowMLFirms === 'Y' && $scope.Option.toUpperCase() === "EBILLING" && $scope.CompanyTypeCode == 'D') {
            $("#lfListBtn").removeClass("lookupBtn ng-hide").addClass("lookupBtn k-button");
        }
        else {
            $("#lfListBtn").removeClass("lookupBtn k-button").addClass("lookupBtn ng-hide");
        }

        var lfOfficeCtrl = $('#LFOfficeCtrl').data("kendoComboBox");
        if ((lfOfficeCtrl !== undefined) && (lfOfficeCtrl !== null)) {
            lfOfficeCtrl.select(function (dataItem) {
                return dataItem.OfficeId === $scope.LFOfficeSelectedItem;
            });
            lfOfficeCtrl.bind('select', $scope.LFOfficeComboBoxOnSelect);
        }


        var attorneyTypeCtrl = $('#AttorneyTypeCtrl').data("kendoComboBox");
        if ((attorneyTypeCtrl !== undefined) && (attorneyTypeCtrl !== null)) {
            attorneyTypeCtrl.select(function (dataItem) {
                // $scope.MatterStatusInfo.AttorneyType = $scope.AttorneyTypeSelectedItem;
                return dataItem.Id === $scope.AttorneyTypeSelectedItem;
            });
            attorneyTypeCtrl.bind("change", $scope.AttorneyComboBoxOnChange);
            attorneyTypeCtrl.bind('select', $scope.AttorneyTypeComboBoxOnSelect);
            $('#AttorneyTypeCtrl').kendoComboBox({
                dataSource: $scope.sourceAttorneyType,
                dataTextField: 'Name',
                dataValueField: 'Id',
                filter: 'contains',
                change: function (e) {
                    if (this.value() && this.selectedIndex == -1) {
                        this.select(0);
                        bootbox.alert({ message: "Invalid AttorneyType", title: $scope.Labels.LegalSolutionsSuite });
                        if (this.selectedIndex == -1) {
                            this.text("");
                        }
                    }
                    if ($scope.MatterStatusInfo.FirmId == 0 && this.selectedIndex > -1) {
                        bootbox.alert({ message: $scope.Labels.AttorneyTypeMsg, title: $scope.Labels.LegalSolutionsSuite });
                        return;
                    }
                }
            }).data('kendoComboBox');
        }
        var LitVenueStateCtrl = $('#LitVenueState').data("kendoComboBox");
        LitVenueStateCtrl.bind('select', $scope.LitVenueStateCComboBoxOnSelect);



        //}

        if ($scope.MatterStatusInfo.UnauditedExpenses < 0) {
            $("#UnauditedExpenses").kendoNumericTextBox({
                format: "(##)",
                decimals: 2,
                step: 1
            });
        }
        else {
            $("#UnauditedExpenses").kendoNumericTextBox({
                format: "n",
                decimals: 2,
                step: 1
            });
        }

        $("#UnauditedFees").kendoNumericTextBox({
            format: "n",
            decimals: 2,
            step: 1
        });

        $scope.lossCountryCtrl = $('#LossCountry').data("kendoComboBox");
        if (($scope.lossCountryCtrl !== undefined) && ($scope.lossCountryCtrl !== null)) {
            $scope.lossCountryCtrl.select(function (dataItem) {
                return dataItem.CountryID === $scope.CountrySelectedItem;
            });
            $scope.lossCountryCtrl.bind('change', $scope.LossCountryComboBoxOnChange);
            $scope.lossCountryCtrl.bind('select', $scope.LossCountryComboBoxOnSelect);
        }



        $scope.lossStateCtrl = $('#LossState').data("kendoComboBox");
        if (($scope.lossStateCtrl !== undefined) && ($scope.lossStateCtrl !== null)) {
            $scope.lossStateCtrl.select(function (dataItem) {
                return dataItem.StateId == $scope.StateSelectedItem;
            });
            $scope.lossStateCtrl.bind('change', $scope.LossStateComboBoxOnChange);
            $scope.lossStateCtrl.bind('select', $scope.LossStateComboBoxOnSelect);
        }

        $scope.lossCountyCtrl = $('#LossCounty').data("kendoComboBox");
        if (($scope.lossCountyCtrl !== undefined) && ($scope.lossCountyCtrl !== null)) {
            $scope.lossCountyCtrl.select(function (dataItem) {
                return dataItem.Id === $scope.CountySelectedItem;
            });
            $scope.lossCountyCtrl.bind('select', $scope.LossCountyComboBoxOnSelect);
        }

        var claimStatusCtrl = $('#ClaimStatus').data("kendoComboBox");
        if ((claimStatusCtrl !== undefined) && (claimStatusCtrl !== null)) {
            claimStatusCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.ClaimStatusSelectedItem;
            });
            claimStatusCtrl.bind('select', $scope.ClaimStatusComboBoxOnSelect);
        }


        $scope.strategyCtrl = $('#Strategy').data("kendoComboBox");
        if (($scope.strategyCtrl !== undefined) && ($scope.strategyCtrl !== null)) {
            $scope.strategyCtrl.select(function (dataItem) {
                return dataItem.StrategyId === $scope.StrategySelectedItem;
            });
            $scope.strategyCtrl.bind('select', $scope.StrategyComboBoxOnSelect);
        }


        if ($scope.StrategySelectedItem == 0 && $scope.MatterData.MatterStatusID == 1 && ($scope.ParentCompanyName.trim().toUpperCase() === "SWYFFT")) {
            $.ajax({
                url: StrategydefaultAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    StrategyId: 0
                },
                dataType: "json",
                success: function (result) {
                    var sId = 0;
                    if (result.length > 0)
                        sId = result[0].StrategyId;
                    $scope.strategyCtrl.select(function (dataItem) {
                        $scope.MatterClaimInfo.StrategyDetails.SelectedItem = sId;
                        return dataItem.StrategyId === sId;
                    });
                    if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                },
                error: function (result) {
                }
            })
        }

        var venueCountryCtrl = $('#LitVenueCountry').data("kendoComboBox");
        if ((venueCountryCtrl !== undefined) && (venueCountryCtrl !== null)) {
            venueCountryCtrl.select(function (dataItem) {
                return dataItem.CountryID === $scope.VenueCountrySelectedItem;
            });
            venueCountryCtrl.bind('select', $scope.VenueCountryComboBoxOnSelect);
        }

        var jurisdictionCtrl = $('#LitVenueJurisdiction').data("kendoComboBox");
        if ((jurisdictionCtrl !== undefined) && (jurisdictionCtrl !== null)) {

            jurisdictionCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.JurisTypeSelectedItem;
            });
            jurisdictionCtrl.bind('select', $scope.VenueJurisdictionComboBoxOnSelect);
        }

        var venueStateCtrl = $('#LitVenueState').data("kendoComboBox");
        if ((venueStateCtrl !== undefined) && (venueStateCtrl !== null)) {
            venueStateCtrl.select(function (dataItem) {
                return dataItem.StateId == $scope.VenueStateSelectedItem;
            });
            venueStateCtrl.bind('select', $scope.VenueStateComboBoxOnSelect);
        }

        var districtCtrl = $('#LitVenueFedDistrict').data("kendoComboBox");
        if ((districtCtrl !== undefined) && (districtCtrl !== null)) {
            districtCtrl.select(function (dataItem) {
                return dataItem.Id == $scope.DistrictsSelectedItem;
            });
            districtCtrl.bind('select', $scope.VenueFedDistrictComboBoxOnSelect);
        }

        var venueCountyCtrl = $('#LitVenueCounty').data("kendoComboBox");
        if ((venueCountyCtrl !== undefined) && (venueCountyCtrl !== null)) {
            venueCountyCtrl.select(function (dataItem) {
                return dataItem.Id === $scope.VenueCountySelectedItem;
            });
            venueCountyCtrl.bind('select', $scope.VenueCountyComboBoxOnSelect);
        }
        $scope.LitVenueJurisdictionComboBoxOnChange();
        var jurisTypeCtrl = $('#LitVenueJurisType').data("kendoComboBox");
        if ((jurisTypeCtrl !== undefined) && (jurisTypeCtrl !== null)) {
            jurisTypeCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.JurisdictionSelectedItem;
            });
            jurisTypeCtrl.bind('select', $scope.VenueJurisTypeComboBoxOnSelect);
        }
        jurisTypeCtrl.enable(false);

        var ClaimantProviderdataSource = new kendo.data.DataSource({
            data: $scope.ClaimantProvider
        });
        $("#LitVenueProviderlistView").kendoListView({
            dataSource: ClaimantProviderdataSource,
            template: "<div>#:NAME#</div>",
            selectable: true,
            autoBind: false
        });
        ClaimantProviderdataSource.read();




        var courtCtrl = $('#LitVenueCourt').data("kendoComboBox");
        if ((courtCtrl !== undefined) && (courtCtrl !== null)) {
            courtCtrl.select(function (dataItem) {
                return dataItem.Id.toString() === $scope.CourtsSelectedItem;
            });
            courtCtrl.bind('select', $scope.VenueCourtComboBoxOnSelect);
        }

        var UWDCtrl = $('#MiPolUwd').data("kendoComboBox");
        if ((UWDCtrl !== undefined) && (UWDCtrl !== null)) {
            UWDCtrl.select(function (dataItem) {
                return dataItem.DivisionCode === $scope.UnderwritingDivisionsSelectedItem;
            });
            UWDCtrl.bind('select', $scope.UWDComboBoxOnSelect);
        }

        var LOBCtrl = $('#MiPolLob').data("kendoComboBox");
        if ((LOBCtrl !== undefined) && (LOBCtrl !== null)) {
            LOBCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.LOBSelectedItem;
            });
            LOBCtrl.bind('select', $scope.LobComboBoxOnSelect);
        }

        //rajnarayananv
        var CatastropheCodeCtrl = $('#CatastropheCode').data("kendoComboBox");
        if ((CatastropheCodeCtrl !== undefined) && (CatastropheCodeCtrl !== null)) {
            CatastropheCodeCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.CatastropheCodeSelectedItem;  ////
            });
            CatastropheCodeCtrl.bind('select', $scope.CatastropheCodeComboBoxOnSelect); ////
        }

        var ProgCtrl = $('#MiPolProg').data("kendoComboBox");
        if ((ProgCtrl !== undefined) && (ProgCtrl !== null)) {
            ProgCtrl.select(function (dataItem) {
                return dataItem.ProgramNameId === $scope.ProgramNamesSelectedItem;
            });
            ProgCtrl.bind('select', $scope.ProgComboBoxOnSelect);
        }

        $("#MatterEffDt").kendoDatePicker({
            max: new Date()
        }).keypress(function (evt) {
            var keycode = evt.charCode || evt.keyCode;

            var dateLen = $('#' + this.id).val().length;
            if (dateLen >= 10) return false;

            if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) { // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
                return true;
            } else {
                return false;
            }
        }).contextmenu(function (evt) {
            return false;
        });
        if (_popupIndicator === undefined) _popupIndicator = "";
        if ($scope.ParentCompanyName.trim().toUpperCase() === "AIG ZEUS" && _popupIndicator === "") {
            var objMatterEffDt = $('#MatterEffDt').data("kendoDatePicker");
            objMatterEffDt.enable(true);
        }

        $("#MatterRateEffDt").kendoDatePicker({
            max: new Date()
        }).keypress(function (evt) {
            var keycode = evt.charCode || evt.keyCode;

            var dateLen = $('#' + this.id).val().length;
            if (dateLen >= 10) return false;

            if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) { // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
                return true;
            } else {
                return false;
            }
        }).contextmenu(function (evt) {
            return false;
        });


        $("#DateOfLoss").kendoDatePicker({
            max: new Date()
        }).keypress(function (evt) {
            var keycode = evt.charCode || evt.keyCode;

            var dateLen = $('#' + this.id).val().length;
            if (dateLen >= 10) return false;

            if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) { // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
                return true;
            } else {
                return false;
            }
        }).contextmenu(function (evt) {
            return false;
        });

        $("#DateOfNotice").kendoDatePicker({
            max: new Date()
        }).keypress(function (evt) {
            var keycode = evt.charCode || evt.keyCode;

            var dateLen = $('#' + this.id).val().length;
            if (dateLen >= 10) return false;

            if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) { // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
                return true;
            } else {
                return false;
            }
        }).contextmenu(function (evt) {
            return false;
        });
        $("#Share").kendoNumericTextBox({
            format: "#.###",
            decimals: 3,
            min: 0,
            step: 0.001,
            round: false,
            restrictDecimals: true
        }).data("kendoNumericTextBox");

        $scope.ClaimValidator = $("#claimForm").kendoValidator({
            rules: {
                SharePercentageRule: function (input) {
                    var isValid = true;
                    var SharePercentageVal = $("#Share").val();
                    if (input.is("[name=Share]")) {
                        if (typeof SharePercentageVal == null || SharePercentageVal == "" || (SharePercentageVal > 100))
                            isValid = false;
                    }
                    return isValid;
                },
                DateOfLossRule: function (input) {
                    var isValid = true;
                    var DateOfLossVal = $("#DateOfLoss").val();
                    if (input.is("[name=DateOfLoss]")) {
                        if (typeof DateOfLossVal !== null && DateOfLossVal !== "") {
                            var inputDateDoL = kendo.parseDate(DateOfLossVal, "MM/dd/yyyy");
                            if (!inputDateDoL) {
                                isValid = false;
                            }
                        }
                    }
                    return isValid;
                },
                DateOfNoticeRule: function (input) {
                    var isValid = true;
                    var DateOfNoticeVal = $("#DateOfNotice").val();
                    if (input.is("[name=DateOfNotice]")) {
                        if (typeof DateOfNoticeVal !== null && DateOfNoticeVal !== "") {
                            var inputDateDoN = kendo.parseDate(DateOfNoticeVal, "MM/dd/yyyy");
                            if (!inputDateDoN) {
                                isValid = false;
                            }
                        }
                    }
                    return isValid;
                },
            },
            messages: {
                SharePercentageRule: $scope.Labels.SharePctRuleMatInfo,
                DateOfLossRule: $scope.Labels.InvalidDate,
                DateOfNoticeRule: $scope.Labels.InvalidDate
            }
        }).data("kendoValidator");

        $scope.CountryInfoValidator = $("#CountryInfo").kendoValidator({
            rules: {
                maxDigitAllowed: function (input) {
                    var isValid = true;
                    var MiMatNFActions = $("#MiMatNFActions").val();
                    if (input.is("[name=MiMatNFActions]")) {
                        if (MiMatNFActions.length >= 10)
                            isValid = false;
                    }
                    return isValid;
                }
            },
            messages: {
                maxDigitAllowed: $scope.Labels.MaxDigitRuleMatInf
            }
        }).data("kendoValidator");


        if (!$scope.isclosematter) {
            disableInputs();
        }
        if (_CompanyTypeCode == 'L') {
            $('#DivisionAndOffice').prop("disabled", true);
            $('#Strategy').prop("disabled", true);
        }
        restrictDatePickerEdit();

        $("#txtDateOfservice").keypress(function (evt) {

            var keycode = evt.charCode || evt.keyCode;
            //Allow to enter multiple dates manually using comma separator.
            // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash, 44 - comma, 32 - spacebar
            if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191 || keycode == 44 || keycode == 32) {
                return true;
            } else {
                return false;
            }
        }).contextmenu(function (evt) {
            return false;
        });

        //LSS-7284

        if ($scope.AllowTrailDateReminderForLawfirm == 'Y' && $scope.MatterData.TrialDateNotifyInd && localStorageService.get("userProfileData").CompanyTypeCode === "L") {
            bootbox.dialog({
                message: $scope.Labels.TrialDateNotify,
                title: "Legal Solutions Suite",
                closeButton: false,
                buttons: {
                    Yes: {
                        label: $scope.Labels.lblMatYesSave,
                        callback: function () {
                            $.ajax({
                                url: resetTrialDateNotifyIndAPI,
                                data: { envId: localStorageService.get("userProfileData").EnvId, matterId: _matterId },
                                dataType: "json",
                                success: function (result) { }
                            });
                        }
                    }
                }
            });
        }

        if ($scope.InterimreportReminder > 0 && localStorageService.get("userProfileData").CompanyTypeCode === "L") {
            $.ajax({
                url: interimreportreminderAPI,
                data: {
                    EnvId: localStorageService.get("userProfileData").EnvId,
                    matterId: _matterId
                },
                dataType: "json",
                async: true,
                success: function (result) {
                    if (result == 1) {
                        bootbox.dialog({
                            message: $scope.Labels.Interimreportreminder,
                            title: "Legal Solutions Suite",
                            closeButton: false,
                            buttons: {
                                Yes: {
                                    label: $scope.Labels.btnMIPOK,
                                }
                            }
                        });
                    }
                },
                error: function (result) {
                    options.error(result);
                }
            });
        }

        //console.log("At this point MIP is completely loaded !");
    }

    $scope.LitVenueStateComboBoxOnChange = function () {
        var LitVenueStateComboBox = $('#LitVenueState').data("kendoComboBox");
        var stateid = LitVenueStateComboBox.value();
        var dataSourceCountry = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getMatterCountyAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            stateCode: stateid,

                        },
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }, autoBind: false
        });

        $('#LitVenueCounty').data("kendoComboBox").setDataSource(dataSourceCountry)
        $('#LitVenueCounty').data("kendoComboBox").refresh();


        var dataSourcedistrict = new kendo.data.DataSource({
            autoBind: false,
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getMatterDistrictsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            stateCode: stateid,

                        },
                        dataType: "json",
                        success: function (result) {
                            // result.unshift({ "OfficeID": "0", "Office": "No Selection" });
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });

        $('#LitVenueFedDistrict').data("kendoComboBox").setDataSource(dataSourcedistrict)
        $('#LitVenueFedDistrict').data("kendoComboBox").refresh();

    }


    $scope.LitVenueJurisdictionComboBoxOnChange = function () {
        var LitVenueJurisdiction = $('#LitVenueJurisdiction').data("kendoComboBox");
        var value = LitVenueJurisdiction.value();
        $scope.JurisType = $filter('filter')($scope.JurisTypesAll, { 'JurisType': value });
        if (value !== '') {

            var combobox = $("#LitVenueJurisType").data("kendoComboBox");
            combobox.enable(true);

            $scope.JurisType.unshift({ "Code": "", "Description": "" });
            $("#LitVenueJurisType").data("kendoComboBox").value("");
            $('#LitVenueJurisType').data("kendoComboBox").setDataSource($scope.JurisType)
            $('#LitVenueJurisType').data("kendoComboBox").refresh();

        } else {
            $("#LitVenueJurisType").data("kendoComboBox").value("");
            $('#LitVenueJurisType').data("kendoComboBox").setDataSource([]);
            $('#LitVenueJurisType').data("kendoComboBox").refresh();

        }

    }

    function disableInputs() {

        $('#SearchInfo').find(':input').prop("disabled", true);
        $('#firmstatustemplateinfo').find(':input').prop("disabled", true);
        $('#firmstatustemplateinfo').find('.k-select').css("display", "none");
        $('#claimForm').find(':input').prop("disabled", true);
        $('#claimForm').find('.k-select').css("display", "none");
        $('#CountryInfo').find(':input').prop("disabled", true);
        $('#CountryInfo').find('.k-select').css("display", "none");
        $('#PolicyInfo').find(':input').prop("disabled", true);
        $('#PolicyInfo').find('.k-select').css("display", "none");



    }

    $scope.LossCountryComboBoxOnChange = function (e) {
        if (typeof $scope.lossCountryCtrl.selectedIndex === 'undefined' || $scope.lossCountryCtrl.selectedIndex === -1) {
            $scope.lossStateCtrl.setDataSource([]);
            $scope.lossStateCtrl.dataSource.insert(0, {
                State: "Must Select Country First", StateId: "0"
            });
            $scope.lossStateCtrl.select(0);
        }
        else {
            var dataSource = new kendo.data.DataSource({
                autoBind: false,
                transport: {
                    read: {
                        url: getStateDataAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            sCountryCode: $scope.lossCountryCtrl.value()
                        }
                    }
                }
            });
            $scope.lossStateCtrl.setDataSource(dataSource);
            $('#LossState').data("kendoComboBox").text(null);
            $('#LossState').data("kendoComboBox").refresh();
            $scope.lossCountyCtrl.setDataSource([]);
            $scope.lossCountyCtrl.value('');
        }
        $scope.LitScanCountryValue = $('#LitVenueCountry').data("kendoComboBox").value();
        if ($scope.LitScanCountryValue == "") {
            $scope.VenueCountrySelectedItem = "";
        }
        if ($scope.SetJuriLossLoc == "Y" && $scope.VenueCountrySelectedItem == "") {
            $scope.VenueCountrySelectedItem = $scope.lossCountryCtrl.value();
            var venueCountryCtrl = $('#LitVenueCountry').data("kendoComboBox");
            if ((venueCountryCtrl !== undefined) && (venueCountryCtrl !== null)) {
                venueCountryCtrl.select(function (dataItem) {
                    return dataItem.CountryID === $scope.VenueCountrySelectedItem;
                });
                venueCountryCtrl.trigger('select');
            }
        }
    }

    $scope.LossStateComboBoxOnChange = function (e) {
        if (typeof $scope.lossStateCtrl.selectedIndex === 'undefined' || $scope.lossStateCtrl.selectedIndex === -1) {
            $scope.lossCountyCtrl.setDataSource([]);
            $scope.lossCountyCtrl.dataSource.insert(0, {
                Name: "Must Select State First", Id: "0"
            });
            $scope.lossCountyCtrl.select(0);
        }
        else {
            var stateId = this.dataItem($scope.lossStateCtrl.selectedIndex).StateId;
            if (typeof stateId !== 'undefined') {
                var dataSource = new kendo.data.DataSource({
                    autoBind: false,
                    async: true,
                    transport: {
                        read: {
                            url: getMatterCountyAPI,
                            data: {
                                envId: localStorageService.get("userProfileData").EnvId,
                                stateCode: stateId
                            }
                        }
                    }
                });
                $scope.lossCountyCtrl.setDataSource(dataSource);
            }
            $('#LossCounty').data("kendoComboBox").text(null);
            $('#LossCounty').data("kendoComboBox").refresh();
        }
        $scope.LitScanStateValue = $('#LitVenueState').data("kendoComboBox").text();
        if ($scope.LitScanStateValue == "") {
            $scope.VenueStateSelectedItem = "";
        }
        if ($scope.SetJuriLossLoc == "Y" && $scope.VenueStateSelectedItem == "") {

            $scope.VenueStateSelectedItem = this.dataItem($scope.lossStateCtrl.selectedIndex).StateId;
            var venueStateCtrl = $('#LitVenueState').data("kendoComboBox");
            if ((venueStateCtrl !== undefined) && (venueStateCtrl !== null)) {
                venueStateCtrl.select(function (dataItem) {
                    return dataItem.StateId == $scope.VenueStateSelectedItem;
                });
                venueStateCtrl.trigger('select');
            }
        }
    }

    $scope.ServiceDateChange = function () {
        var serviceDatePicker = $('#DateOfservice').data("kendoDatePicker");
        var newDate = kendo.toString(serviceDatePicker.value(), "MM/dd/yyyy");
        var txtdate = $('#txtDateOfservice').val();
        if (newDate !== null && !(newDate === $scope.previousSelectedDate)) {
            if ($('#txtDateOfservice').val().length === 0)
                $('#txtDateOfservice').val(newDate);
            else {
                if ((txtdate.trim().length - 1) === txtdate.trim().lastIndexOf(',')) { //if already comma is manually typed after a date and selecting another date.
                    $('#txtDateOfservice').val(txtdate.trim() + " " + newDate);
                }
                else {
                    $('#txtDateOfservice').val(txtdate.trim() + ", " + newDate);
                }
            }
        }
        $scope.previousSelectedDate = newDate;
        $scope.MatterVenueInfo.DateofService = $('#txtDateOfservice').val();
        $scope.txtDateOfservice = $('#txtDateOfservice').val();
    }

    function claimGridProgressStopLoading() {
        var gridElement = $("#claimGrid");
        if (typeof gridElement[0].getElementsByClassName('k-icon k-plus')[0] != 'undefined') {
            gridElement[0].getElementsByClassName('k-icon k-plus')[0].removeAttribute("href");
        }
        kendo.ui.progress(gridElement, false);
    };

    $scope.flagForClaimGrid = true;
    function claimGridProgressStartLoading(e) {
        if ($scope.flagForClaimGrid == true) {
            var gridElement = $("#claimGrid");
            kendo.ui.progress(gridElement, true);
        }
        else {
            e.preventDefault();
        }
        $scope.flagForClaimGrid = false;
    };


    $scope.MatterGridOptions = function (dataItem) {

        matterGridOptions.toolbar = [{ template: kendo.template($("#addClaimantTemplate").html()) }];
        matterGridOptions.autoBind = false,
            matterGridOptions.selectable = true;
        matterGridOptions.sortable = true;
        matterGridOptions.scrollable = true;
        matterGridOptions.dataSource = $scope.sourceClaimantsGrid;
        matterGridOptions.detailExpand = function (e) {
            if ($scope.expandedRow != null && $scope.expandedRow[0] != e.masterRow[0]) {
                $scope.claimGrid.collapseRow($scope.expandedRow);
            }
            var detailCoverageGrid = e.detailRow.find("#coverageGrid").data("kendoGrid");
            //e.detailRow.parent().parent().parent().css('min-height', '408px');
            e.detailRow.parent().parent().parent().css('overflow', 'auto');
            detailCoverageGrid.refresh();
            $scope.expandedRow = e.masterRow;
        };
        matterGridOptions.detailTemplate = kendo.template($("#detail-template").html());
        matterGridOptions.dataBinding = function (e) {
            if (e.action == "itemchange") {
                e.preventDefault();
            }
            //console.log(e.action);
        };
        matterGridOptions.dataBound = function () {
            var rows = this.items();
            if (rows.length > 0) {
                $(".k-grid-delete").html('<span class="k-icon k-delete"></span>');
            }
            if (_usergroupcode.toUpperCase() == "ADMINISTRATOR" && _CompanyTypeCode == "D") { } else {
                $(".k-grid-delete").addClass("k-state-disabled");
            }

            if (typeof $scope.MatterData !== 'undefined' && $scope.MatterData.MatterStatus == 'Closed') {
                this.hideColumn(deleteColumnIndex);
            }
            if (typeof $('.exportMenuTarget-claimGrid') === 'undefined' || $('.exportMenuTarget-claimGrid').length === 0) {
                commonLssService.CheckGrid('ClaimantPanelGridExport', 'claimGrid');
            }



            claimGridProgressStopLoading();

            $('#claimGrid .k-pager-refresh').bind('click', function (event) {
                if (this.title != "Export") {
                    $scope.RefreshClaimantsGrid();
                }
            });
            this.expandRow(this.tbody.find("tr.k-master-row").first());
        };
        //matterGridOptions.Change = function (e) {
        //    ;
        //    if ($scope.expandedRow != null && $scope.expandedRow[0] != e.masterRow[0]) {
        //        {

        //        }

        //};
        matterGridOptions.detailInit = function (e) {
            restrictDatePickerEdit();

            if (!$scope.isclosematter) {
                $('#claimGrid').find(':input').prop("disabled", true);
                $('#claimGrid').find('.k-select').css("display", "none");
            }
            //Max Date Set
            var today = new Date();
            var dd = today.getDate();
            var mm = today.getMonth();
            var yyyy = today.getFullYear();
            e.detailRow.find("#SuitFiled").data("kendoDatePicker").max(new Date(yyyy, mm, dd));
            e.detailRow.find("#ProcessServed").data("kendoDatePicker").max(new Date(yyyy, mm, dd));
            e.detailRow.find("#AnswerFiled").data("kendoDatePicker").max(new Date(yyyy, mm, dd));
            //
            
            $scope.ClaimantID = e.data.ClaimantId
            $scope.PrimaryClaimant = e.data.PrimaryClaimant;
            $scope.LowImpact = e.data.LowImpact;
            $scope.LegalOpinion2 = e.data.LegalOpinion;
            $scope.SuitFiled = e.data.SuitFiled;
            $scope.ProcessServed = e.data.ProcessServed;
            $scope.AnswerDue = e.data.AnswerDue;
            $scope.AnswerFiled = e.data.AnswerFiled;

            $scope.OpposingCounselId = e.data.OpposingCounselId;
            $scope.OpposingCounsel = e.data.OpposingCounsel;
            $scope.OpposingLawFirm = e.data.OpposingLawFirm;
            $scope.ReserveSplitChk = e.data.ReserveSpiltInd;

            e.data.SpecialityDetails.CaseTypes.shift();
            $scope.sourceSpecialities = new kendo.data.DataSource({
                autoBind: false,
                data: e.data.SpecialityDetails.CaseTypes
            });
            $scope.SpecialitiesSelectedItem = e.data.SpecialityDetails.SelectedItem;

            $scope.sourceSymbol = new kendo.data.DataSource({
                autoBind: false,
                data: e.data.SymbolDetails.Symbols
            });
            $scope.SymbolSelectedItem = e.data.SymbolDetails.SelectedItem;

            $scope.sourceIssueDispute = new kendo.data.DataSource({
                autoBind: false,
                data: e.data.IssueDisputeDetails.IssueDisputes
            });
            $scope.IssueDisputeSelectedItem = e.data.IssueDisputeDetails.SelectedItem;

            $scope.disablePrimaryClaimant = ($scope.CompanyTypeCode == 'L') || ($scope.sourceClaimantsGrid.data().length <= 1);

            if ($scope.sourceClaimantsGrid.data().length == 1) {
                e.data.PrimaryClaimant = true;
            }

            $scope.primaryClaimantChange = function () {
                if (e.detailRow.find('#PrimaryClaimant').is(":checked"))
                    e.data.PrimaryClaimantInd = "Yes"
                else
                    e.data.PrimaryClaimantInd = "No"
            };

            $scope.OpposingChange = function () {

                e.data.OpposingCounsel = $scope.OpposingCounsel;
                e.data.OpposingCounselId = $scope.OpposingCounselId;
                e.data.OpposingLawFirm = $scope.OpposingLawFirm;
            };

            var specialitiesCtrl = e.detailRow.find('#Specialities').data("kendoComboBox");
            if ((specialitiesCtrl !== undefined) && (specialitiesCtrl !== null)) {
                specialitiesCtrl.setDataSource($scope.sourceSpecialities);
                specialitiesCtrl.select(function (dataItem) {
                    return dataItem.Id === $scope.SpecialitiesSelectedItem;
                });
                specialitiesCtrl.bind('select', function (ev) {
                    e.data.SpecialityDetails.SelectedItem = this.dataItem(ev.item.index()).Id;
                    e.data.SpecialityName = this.dataItem(ev.item.index()).Description;
                    if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                });
            }

            var symbolCtrl = e.detailRow.find('#Symbol').data("kendoComboBox");
            if ((symbolCtrl !== undefined) && (symbolCtrl !== null)) {
                symbolCtrl.select(function (dataItem) {
                    return dataItem.Code === $scope.SymbolSelectedItem;
                });
                symbolCtrl.bind('select', function (ev) {
                    e.data.SymbolDetails.SelectedItem = this.dataItem(ev.item.index()).Code;
                    if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                });
            }

            var issueDisputeCtrl = e.detailRow.find('#IssueDispute').data("kendoComboBox");
            if ((issueDisputeCtrl !== undefined) && (issueDisputeCtrl !== null)) {
                issueDisputeCtrl.select(function (dataItem) {
                    return dataItem.Id === $scope.IssueDisputeSelectedItem;
                });
                issueDisputeCtrl.bind('select', function (ev) {
                    e.data.IssueDisputeDetails.SelectedItem = this.dataItem(ev.item.index()).Id;
                    if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                });
            }
            GetToolTipLoad();
            
            var coverageGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('ClaimantsCoveragesGridExport', 'coverageGrid'));
            if (e.data.CoverageDetails.length == 0) {
                e.data.CoverageDetails.push({
                    CoverageID: 0,
                    ClaimantCol: { Id: 0, Name: "" },
                    AccidentType: { Id: 0, Description: "" },
                    Severity: { Code: "", Description: "" },
                    NatureOfInjury: { Code: "", Description: "" },
                    SplitPercentage: 0,
                    ClaimantId: e.data.ClaimantId
                });
            }
            else {

                var clmId = e.data.ClaimantId;
                angular.forEach(e.data.CoverageDetails, function (value, item) {
                    value.ClaimantId = clmId
                });
            }

            coverageGridOptions.dataSource = { data: e.data.CoverageDetails, pageSize: 5 };
            coverageGridOptions.pageable = { refresh: false };
            coverageGridOptions.columns = [

                {
                    template: '<input type="checkbox" id="cvchk_#:CoverageID#" class="checkbox"></input>', hidden: ($scope.CarrierCustomerInd && $scope.ReserveSplitChk), width: "3%"
                },
                {
                    title: $scope.Labels.MATN_COL, template: kendo.template($("#clmTemplate").html()), attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_AccidentType, template: kendo.template($("#accTemplate").html()), attributes: { "class": "hasTooltip" }, hidden: $scope.AccTypeCnt, attributes: {
                        "class": "hasTooltip"
                    }
                },
                {
                    title: $scope.Labels.MATN_Severity, template: kendo.template($("#sevTemplate").html()), attributes: {
                        "class": "hasTooltip"
                    }
                },
                {
                    title: $scope.Labels.MATN_NatureOfInjury, template: kendo.template($("#ntrTemplate").html()), attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_ReserveType, field: "ReserveType", hidden: !$scope.CarrierCustomerInd, attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_Unit, field: "Unit", hidden: !$scope.CarrierCustomerInd, attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_LossType, field: "LossType", hidden: !$scope.CarrierCustomerInd, attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_ReserveSubType, field: "ReserveSubTypeDesc", hidden: !$scope.CarrierCustomerInd, attributes: {
                        "class": "hasTooltip"
                    }
                },
                {
                    title: $scope.Labels.MATN_Policy, field: "Policy", hidden: !($scope.CarrierCustomerInd && $scope.ReserveSplitChk), attributes: {
                        "class": "hasTooltip"
                    }
                },
                {
                    title: $scope.Labels.MATN_SplitPercent, field: "SplitPercentage", template: kendo.template($("#splitTemplate").html()),
                    hidden: !($scope.CarrierCustomerInd && $scope.ReserveSplitChk)
                },
                { command: [{ text: "delete", click: $scope.deleteCoverageRow }], title: " ", width: "5%" }
            ];

            coverageGridOptions.dataBinding = function (e) {
                if (e.action == "sync") {
                    e.preventDefault();
                }
            };
            coverageGridOptions.dataBound = function (e) {
                var data = this.dataSource.view();

                if (data[0].CoverageID) {
                    $(".k-grid-delete").html('<span class="k-icon k-delete"></span>');
                } else {
                    this.hideColumn(deleteColumnIndexCov);
                }
                if (typeof $('.exportMenuTarget-coverageGrid') === 'undefined' || $('.exportMenuTarget-coverageGrid').length === 0) {
                    commonLssService.CheckGrid('ClaimantsCoveragesGridExport', 'coverageGrid');
                }

                $(".k-grouping-header").hide();
                commonLssService.isGroupingShowed = false;

                $.each(data, function (i, item) {

                    $scope.claimantColSelectedItem = this.ClaimantCol.Id;
                    $("#clm_" + this.CoverageID + "_" + this.ClaimantId).kendoDropDownList({
                        dataSource: $scope.dataSourceClm,
                        dataTextField: "Name",
                        dataValueField: "Id",
                        select: function (ev) {
                            item.ClaimantCol.Id = this.dataItem(ev.item.index()).Id;
                        },
                        change: function (e) {

                            GetToolTip();
                        }
                    });

                    $("#clm_" + this.CoverageID + "_" + this.ClaimantId).data('kendoDropDownList').select(function (dataItem) {
                        return dataItem.Id === $scope.claimantColSelectedItem;
                    });

                    if (this.AccidentType != null) {
                        $scope.accidentSelectedItem = this.AccidentType.Id;
                    }
                    else {
                        this.AccidentType = { id: null, Description: null };
                    }
                    $("#acc_" + this.CoverageID + "_" + this.ClaimantId).kendoDropDownList({
                        dataSource: $scope.dataSourceAcc,
                        dataTextField: "Description",
                        dataValueField: "Id",
                        select: function (ev) {
                            item.AccidentType.Id = this.dataItem(ev.item.index()).Id;
                        },
                        change: function (e) {

                            GetToolTip();
                        }
                    });

                    $("#acc_" + this.CoverageID + "_" + this.ClaimantId).data('kendoDropDownList').select(function (dataItem) {
                        return dataItem.Id === $scope.accidentSelectedItem;
                    });


                    if (this.Severity != null) {
                        $scope.severitySelectedItem = this.Severity.Code;
                    }
                    else {
                        this.Severity = { Code: null, Description: null };
                    }
                    $("#sev_" + this.CoverageID + "_" + this.ClaimantId).kendoDropDownList({
                        dataSource: $scope.dataSourceSev,
                        dataTextField: "Description",
                        dataValueField: "Code",
                        select: function (ev) {
                            item.Severity.Code = this.dataItem(ev.item.index()).Code;
                        },
                        change: function (e) {

                            GetToolTip();
                        }
                    });

                    $("#sev_" + this.CoverageID + "_" + this.ClaimantId).data('kendoDropDownList').select(function (dataItem) {
                        return dataItem.Code === $scope.severitySelectedItem;
                    });

                    if (this.NatureOfInjury != null) {
                        $scope.natureSelectedItem = this.NatureOfInjury.Code;
                    }
                    else {
                        this.NatureOfInjury = { Code: null, Description: null };
                    }
                    $("#ntr_" + this.CoverageID + "_" + this.ClaimantId).kendoDropDownList({
                        dataSource: $scope.dataSourceNtr,
                        dataTextField: "Description",
                        dataValueField: "Code",
                        select: function (ev) {
                            item.NatureOfInjury.Code = this.dataItem(ev.item.index()).Code;
                        },
                        change: function (e) {

                            GetToolTip();
                        }
                    });

                    $("#ntr_" + this.CoverageID + "_" + this.ClaimantId).data('kendoDropDownList').select(function (dataItem) {
                        return dataItem.Code === $scope.natureSelectedItem;
                    });

                    // Set Split Percentage Value
                    $("#split_" + this.CoverageID).val(this.SplitPercentage.toFixed(2));

                    // Check Primary Coverage or Set First coverage row as primary in case none is checked
                    if (this.IsPrimaryCoverage == true) {
                        $("#cvchk_" + this.CoverageID)[0].checked = true;
                    }
                    else {
                        $("#cvchk_" + this.CoverageID)[0].checked = false;
                    }

                });
                
                // Call selectClaimantCvg: Only one coverage can be selected as primary at a time
                e.sender.content.bind("click", ".checkbox", selectClaimantCvg);
                // Format split Percent textbox value till 2 decimal places
                e.sender.content.find("input[type=number]").kendoNumericTextBox({
                    format: "{0:N2}",
                    decimals: 2,
                    min: 0,
                    step: 1,
                });

            };

            e.detailRow.find('#EnReserveSpilt').bind('click', e.detailRow.find('#coverageGrid'), function (event) {
                var cvgGrid = event.data.data("kendoGrid");
                if (this.checked) {
                    cvgGrid.hideColumn(0);
                    cvgGrid.showColumn("Policy");
                    cvgGrid.showColumn("SplitPercentage");

                }
                else {
                    cvgGrid.showColumn(0);
                    cvgGrid.hideColumn("Policy");
                    cvgGrid.hideColumn("SplitPercentage");
                }

            });
            e.detailRow.find("#coverageGrid").kendoGrid(coverageGridOptions).data("kendoGrid");

            e.detailRow.find('.k-update-button').unbind();
            e.detailRow.find('.k-update-button').bind('click', function (event) {
                var saveCallback = function () {
                    //if (!$scope.addClaimantValidator.validate()) {
                    //    event.preventDefault();
                    //    event.stopPropagation();
                    //}
                    //else {
                    if (!$scope.ClaimantsChangesNotExist()) {
                        
                        if (e.detailRow.find('input[name="PrimaryClaimant"]').is(":checked")) {
                            for (var i = 0; i < $scope.sourceClaimantsGrid.data().length; i++) {
                                if (e.detailRow.find('#ClaimantName').val() === $scope.sourceClaimantsGrid.data()[i].Claimant)
                                    $scope.sourceClaimantsGrid.data()[i].PrimaryClaimant = true;
                                else
                                    $scope.sourceClaimantsGrid.data()[i].PrimaryClaimant = false;
                            }

                        }


                        $scope.SaveClaimants(true);
                    }
                    if ($scope.expandedRow != null && !$scope.SaveClaimantError) {
                        $scope.claimGrid.collapseRow($scope.expandedRow);
                    }
                    //}
                }


                if (true) {
                    RequiredFieldsCheck('claimant');
                    if (!RequiredFieldsMissing)
                        saveCallback();
                    //commonLssService.checkRequiredFields({
                    //    subSection: 'claimant',
                    //    callback: saveCallback
                    //})
                }
                else
                    saveCallback();
            });
            e.detailRow.find('.k-cancel-button').on('click', function () {
                if ($scope.expandedRow != null) {
                    $scope.claimGrid.collapseRow($scope.expandedRow);
                }
            });
            //$scope.createClaimantValidator();
        };
        matterGridOptions.detailCollapse = function (e) {
            e.detailRow.parent().parent().parent().css('height', '0px');


        };

        //matterGridOptions.detailCollapse = function (e) {
        //    e.detailRow.parent().parent().parent().css('height', '0px');
        //};

        matterGridOptions.columns = [{
            field: "Claimant",
            title: $scope.Labels.MATN_Claimant
        }, {
            field: "Status",
            title: $scope.Labels.MATN_Status
        }, {
            field: "PrimaryClaimantInd",
            title: $scope.Labels.MATN_PrimaryClaimant

        }, {
            field: "SpecialityName",
            title: $scope.Labels.MATN_Specialties
        },
        { command: [{ text: "delete", click: $scope.deleteClaimantsRow }], title: $scope.Labels.MATN_Delete, width: "150px" }
        ];
        return matterGridOptions;
    };


    function selectClaimantCvg(e) { // Uncheck all checkboxes but this one
        if (e.target.type == 'checkbox') {
            var CoverageCount = 0;
            $('#coverageGrid .k-grid-content').find('input[type=checkbox]').each(function (index, element) {
                if (!(element.id == e.target.id)) {
                    element.checked = false;
                }
                else {
                    element.checked = true;
                }
                CoverageCount = CoverageCount + 1;
            });

            if (CoverageCount > 1 && $scope.LobReserverTypeValidationEnabled) {
                showLssNotification('Info', $scope.Labels.LOBReserveTypeValMsg, 'error');
            }
        }

    }


    OnFocusSelect = function (event) {
        var cell = $(event.currentTarget).closest("td");
        $('#coverageGrid').data("kendoGrid").editCell(cell);
    };

    $scope.deleteClaimantsRow = function (e) {
        e.preventDefault();
        if ($(e.currentTarget).hasClass('k-state-disabled') == false) {
            if ($scope.deleteCoverageID) {
                bootbox.dialog({
                    message: "Are you sure you want to delete this coverage?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: $scope.Labels.lblMatYesSave,
                            callback: function () {
                                $.ajax({
                                    url: deleteMatterCoverageAPI,
                                    data: {
                                        envId: localStorageService.get("userProfileData").EnvId,
                                        coverageId: $scope.deleteCoverageID,
                                        claimantId: $scope.deleteClaimantID,
                                        matterId: _matterId
                                    },
                                    dataType: "json",
                                    success: function (result) {
                                        showLssNotification('', 'Data Deleted Successfully', 'success');
                                        $scope.RefreshClaimantsGrid();
                                        $route.reload();
                                    }
                                });
                                $scope.deleteCoverageID = null;
                                $scope.deleteClaimantID = null;
                            }
                        },
                        No: {
                            label: $scope.Labels.lblMatNoSave,
                            callback: function () {
                                $scope.deleteCoverageID = null;
                                $scope.deleteClaimantID = null;
                            }
                        }
                    }
                });
            } else {
                var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
                bootbox.dialog({
                    message: $scope.Labels.MsgDelClaimant,
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: $scope.Labels.lblMatYesSave,
                            callback: function () {
                                $.ajax({
                                    url: deleteMatterClaimantsAPI,
                                    data: { envId: localStorageService.get("userProfileData").EnvId, claimantId: dataItem.ClaimantId, matterId: _matterId },
                                    dataType: "json",
                                    success: function (result) {
                                        showLssNotification('', 'Data Deleted Successfully', 'success');
                                        $scope.RefreshClaimantsGrid();
                                        $route.reload();
                                    }
                                });
                            }
                        },
                        No: {
                            label: $scope.Labels.lblMatNoSave
                        }
                    }
                });
            }
        }
    }

    $scope.deleteCoverageRow = function (e) {
        e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        $scope.deleteCoverageID = dataItem.CoverageID;
        $scope.deleteClaimantID = dataItem.ClaimantId;
    }

    $scope.AddClaimantClaimantColDropDownEditor = function (container, options) {
        $('<input id=\"ClaimantComboAdd\" required data-text-field="Name" data-value-field="Id" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: false,
                dataSource: $scope.AddClaimantSupportData.ClaimantCols,
                dataBound: function (e) {
                    this.select(function (dataItem) {
                        return dataItem.Id === options.model.ClaimantCol.Id;
                    });
                }
            });
    }

    $scope.AddClaimantAccidentDropDownEditor = function (container, options) {
        $('<input id=\"AccidentComboAdd\" required data-text-field="Description" data-value-field="Id" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: false,
                dataSource: $scope.AddClaimantSupportData.AccidentTypes,
                dataBound: function (e) {
                    this.select(function (dataItem) {
                        return dataItem.Id === options.model.AccidentType.Id;
                    });
                }
            });
    }

    $scope.AddClaimantSeverityDropDownEditor = function (container, options) {
        $('<input id=\"SeverityComboAdd\" required data-text-field="Description" data-value-field="Code" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: false,
                dataSource: $scope.AddClaimantSupportData.Severities,
                dataBound: function (e) {
                    this.select(function (dataItem) {
                        return dataItem.Code === options.model.Severity.Code.toString();
                    });
                }
            });
    }

    $scope.AddClaimantNatureDropDownEditor = function (container, options) {
        $('<input required data-text-field="Description" data-value-field="Code" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: false,
                dataSource: $scope.AddClaimantSupportData.NatureOfInjuries,
                dataBound: function (e) {
                    this.select(function (dataItem) {
                        return dataItem.Code === options.model.NatureOfInjury.Code.toString();
                    });
                }
            });
    }

    $scope.LoadTemplate = function (tempName) {
        if (tempName != '') {

            $scope.template = 'Views/Matter/MatterInformation/' + tempName + '.htm';
            $scope.CollapsePanel(searchPanelBar);
            $scope.CollapsePanel(statusPanel);
            $scope.CollapsePanel(claimPanel);
            $scope.CollapsePanel(claimantPanel);
            $scope.CollapsePanel(countryPanel);
            $scope.CollapsePanel(policyPanel);
        } else {
            $scope.template = null;
            $scope.ExpandPanel(searchPanelBar);
            $scope.ExpandPanel(statusPanel);
            $scope.ExpandPanel(claimPanel);
            $scope.ExpandPanel(claimantPanel);
            $scope.ExpandPanel(countryPanel);
            $scope.ExpandPanel(policyPanel);
        }
        // 
    }

    $scope.CollapsePanel = function (panel) {
        //panel.select(panel.element.children("li")[0]);

        var item = panel.select();
        if (item.hasClass("k-state-active")) {
            item.removeClass("k-state-active");
            panel.collapse(item);
        }
    }

    $scope.ExpandPanel = function (panelBar) {

        panelBar.select(panelBar.element.children("li")[0]);
        var item = panelBar.select();
        // if (item.hasClass("k-state-active")) {
        panelBar.expand(item);
        item.addClass("k-state-active");
        //}
    }

    $scope.SearchDirectory = function (company, catCode, boundId, boundLabel, boundEmail) {
        $scope.directoryCompany = company;
        $scope.directoryCategoryCode = catCode;
        $scope.boundId = boundId;
        $scope.boundLabel = boundLabel;
        $scope.boundEmail = boundEmail;
        switch ($scope.boundLabel) {
            case "MatterClaimInfo.ClaimHandler":
                $scope.selectedEmpId = $scope.MatterClaimInfo.ClaimHandlerId;
                break;
            case "MatterClaimInfo.ClaimHandlerSec":
                $scope.selectedEmpId = $scope.MatterClaimInfo.ClaimHandlerSecId;
                break;
            case "MatterClaimInfo.ClaimSupervisor":
                $scope.selectedEmpId = $scope.MatterClaimInfo.ClaimSupervisorId;
                break;
            case "MatterClaimInfo.ClaimSupervisorSec":
                $scope.selectedEmpId = $scope.MatterClaimInfo.ClaimSupervisorSecId;
                break;
            case "MatterClaimInfo.ClaimManager":
                $scope.selectedEmpId = $scope.MatterClaimInfo.ClaimManagerId;
                break;
            case "MatterClaimInfo.ClaimManagerSec":
                $scope.selectedEmpId = $scope.MatterClaimInfo.ClaimManagerSecId;
                break;;
            case "MatterPolicyInfo.PolicyContact":
                $scope.selectedEmpId = $scope.MatterPolicyInfo.PolicyContactId;
                break;
            case "MatterStatusInfo.Contact":
                $scope.selectedEmpId = $scope.MatterStatusInfo.ContactId;
                break;
            case "MatterStatusInfo.LeadAttorney":
                $scope.selectedEmpId = $scope.MatterStatusInfo.LeadAttorneyId;
                break;
            case "MatterVenueInfo.Judge":
                $scope.selectedEmpId = $scope.MatterVenueInfo.JudgeId;
                break;
            case "MatterVenueInfo.Provider":
                $scope.selectedEmpId = 0;
                break;
        }

        if ($scope.selectedEmpId == 0 && localStorageService.get("userProfileData").CompanyTypeCode != 'D' && $scope.boundLabel != 'MatterStatusInfo.LeadAttorney' && $scope.boundLabel != 'MatterStatusInfo.Contact' && $scope.boundLabel != 'MatterVenueInfo.Judge' && $scope.boundLabel != 'MatterVenueInfo.Provider') {
            bootbox.alert({ message: 'No employee selected for this field', title: $scope.Labels.LegalSolutionsSuite });
        } else {
            $("#directoryWindow").html("");
            $scope.directoryWindow.unbind("activate");
            $scope.directoryWindow.refresh({
                url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
            });
            $scope.ScrollBeforeDirectorySearchX = window.scrollX;
            $scope.ScrollBeforeDirectorySearchY = window.scrollY;
            $scope.directoryWindow.title($scope.Labels.DirectorySearchScreenTitle);
            $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);
            $scope.directoryWindow.bind("close", $scope.CloseDirectorySearch);
            $scope.directoryWindow.open().center();
        }

    }
    $scope.LitigationPopUp = function () {
        $scope.LitScanStateValue = $('#LitVenueState').data("kendoComboBox").text();
        $scope.LitScanCountyValue = $('#LitVenueCounty').data("kendoComboBox").text();
        $scope.LitScanCountryValue = $('#LitVenueCountry').data("kendoComboBox").value();
        $scope.LitScanCountyidValue = $('#LitVenueCounty').data("kendoComboBox").value();
        $scope.litScanDocketNo = $('#LitVenueDocketNumber').val();
        var LitPopUpObj = {
            country: $scope.LitScanCountryValue,
            state: $scope.LitScanStateValue,
            stateId: $scope.MatterVenueInfo.StateProvDetails.SelectedItem,
            county: $scope.LitScanCountyValue,
            claim_number: $scope.MatterClaimInfo.ClaimNumber,
            case_number: $scope.litScanDocketNo,
            case_name: $scope.MatterData.MatterName
        }
        commonLssService.LetterPanelId = 'LitPopUp';
        commonLssService.setLetterFormatState({ obj: LitPopUpObj });
        var _url = returnAppUrl(true) + "/Views/Matter/MatterInformation/litigationPopUp.htm?popup=true";

        commonLssService.showInModalWindow($("#litigationWindow"), $scope.litigationWindow, "Litigation Cases Details", _url, $(window).width() - 430 + "px", $(window).height() - 100 + "px", null);
    }

    $scope.OpenDirectorySearch = function () {
        localStorageService.add("NotesType", "MIP");
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '', $scope.MatterStatusInfo.Firm, $scope.selectedEmpId);
        $('html,body').scrollTop(0);
    };

    $scope.CloseDirectorySearch = function () {
        window.scroll($scope.ScrollBeforeDirectorySearchX, $scope.ScrollBeforeDirectorySearchY)
    };

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        var mappedId = $parse($scope.boundId);
        var mappedLabel = $parse($scope.boundLabel);
        var mappedEmail = $parse($scope.boundEmail);
        if ($scope.boundLabel == "MatterVenueInfo.Provider" && IsEmpExist($scope.ClaimantProvider, employeeObj.employeeId)) {
            bootbox.dialog({
                message: "Selected employee is already added in Provider's list.",
                title: $scope.Labels.LegalSolutionsSuite,
                buttons: {
                    Yes: {
                        label: $scope.lblCommon.lblCOk,
                        callback: function () {
                        }
                    }
                }
            });
            return false;
        }


        if ($scope.boundId !== '') {
            mappedId.assign($scope, employeeObj.employeeId);
        }

        if ($scope.boundLabel !== '') {
            mappedLabel.assign($scope, employeeObj.employeeName);
        }

        if ($scope.boundEmail !== '') {
            mappedEmail.assign($scope, employeeObj.emailId);
        }

        if ($scope.boundLabel === "dataItem.OpposingCounsel") {

            if ($scope.showAddClaimantButtons) {
                $scope.newClaimantsDataSource.data().OpposingLawFirm = employeeObj.companyName;
                $scope.newClaimantsDataSource.data().OpposingCounselId = employeeObj.employeeId
                $scope.newClaimantsDataSource.data().OpposingCounsel = employeeObj.employeeName

                $("#OpposingLawFirm").val(employeeObj.companyName);
                $("#OppCounsel").val(employeeObj.employeeName);
            } else {
                $scope.OpposingLawFirm = employeeObj.companyName;
                $scope.OpposingCounselId = employeeObj.employeeId
                $scope.OpposingCounsel = employeeObj.employeeName
                $("#OppCounsel").trigger("onchange");
            }

        }

        if ($scope.boundLabel == "MatterStatusInfo.LeadAttorney") {
            localStorageService.add("LeadAttorney", $scope.MatterStatusInfo.LeadAttorney);
            localStorageService.add("LeadAttorneyId", $scope.MatterStatusInfo.LeadAttorneyId);
        }

        if ($scope.boundLabel == "MatterVenueInfo.Provider") {
            $scope.ClaimantProvider.push({ "NAME": employeeObj.employeeName, "directory_addresses_id": employeeObj.employeeId });
            //$scope.ClaimantProvider = employeeObj.employeeName;
            $("#LitVenueProviderlistView").data("kendoListView").dataSource.read();
            if (!$("#claimant")[0].checked) {
                $('#LitVenuePlaintiff').text(ObjectToCommaDelimetString($scope.ClaimantProvider));
            }
        }

        //Added to send LeadAttorney value to LeadAttorney page
        $scope.$broadcast('LeadAttorneyRatting', {
            LeadAttorney: $scope.MatterStatusInfo.LeadAttorney, LeadAttorneyId: $scope.MatterStatusInfo.LeadAttorneyId
        });


        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
            if ($('#ClaimHandler').val() != "" && $('#ClaimManager').val() == "" && $scope.ParentCompanyName.trim().toUpperCase() == "USAA") {
                $scope.GetManagerByClaimRep();
            }
        }

        //$scope.matterInfoSource.at(0).set($scope.boundField, employeeObj.employeeName);
        $scope.directoryWindow.close();

    });

    searchDirScope.$on('employee-unassigned', function (event, employeeObj) {
        var mappedId = $parse($scope.boundId);
        var mappedLabel = $parse($scope.boundLabel);
        var mappedEmail = $parse($scope.boundEmail);
        if ($scope.boundLabel == "MatterVenueInfo.Provider" && IsEmpExist($scope.ClaimantProvider, employeeObj.employeeId)) {
            bootbox.dialog({
                message: "Selected employee is already added in Provider's list.",
                title: $scope.Labels.LegalSolutionsSuite,
                buttons: {
                    Yes: {
                        label: $scope.lblCommon.lblCOk,
                        callback: function () {
                        }
                    }
                }
            });
            return false;
        }


        if ($scope.boundId !== '') {
            mappedId.assign($scope, '');
        }

        if ($scope.boundLabel !== '') {
            mappedLabel.assign($scope, '');
        }

        if ($scope.boundEmail !== '') {
            mappedEmail.assign($scope, '');
        }

        if ($scope.boundLabel === "dataItem.OpposingCounsel") {
            $scope.OpposingLawFirm = '';
            $("#OppCounsel").trigger("onchange");
        }

        if ($scope.boundLabel == "MatterStatusInfo.LeadAttorney") {
            localStorageService.add("LeadAttorney", '');
            localStorageService.add("LeadAttorneyId", '');
        }

        if ($scope.boundLabel == "MatterVenueInfo.Provider") {
            $scope.ClaimantProvider.pop({ "NAME": employeeObj.employeeName, "directory_addresses_id": employeeObj.employeeId });
            $("#LitVenueProviderlistView").data("kendoListView").dataSource.read();
            if (!$("#claimant")[0].checked) {
                $('#LitVenuePlaintiff').text(ObjectToCommaDelimetString($scope.ClaimantProvider));
            }
        }

        //Added to send LeadAttorney value to LeadAttorney page
        $scope.$broadcast('LeadAttorneyRatting', {
            LeadAttorney: $scope.MatterStatusInfo.LeadAttorney, LeadAttorneyId: $scope.MatterStatusInfo.LeadAttorneyId
        });


        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.directoryWindow.close();
    });

    function IsEmpExist(Objects, val) {
        var flag = false;
        if (Objects != null) {
            angular.forEach(Objects, function (value, key) {
                if (value.directory_addresses_id == val) {
                    flag = true;
                }
            });
        }
        return flag;
    }

    $scope.UnAssignContact = function () {
        $scope.MatterStatusInfo.Contact = "";
        $scope.MatterStatusInfo.ContactId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignLeadAttorney = function () {
        $scope.MatterStatusInfo.LeadAttorney = "";
        $scope.MatterStatusInfo.LeadAttorneyId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignClaimHandler = function () {
        $scope.MatterClaimInfo.ClaimHandler = "";
        $scope.MatterClaimInfo.ClaimHandlerId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.GetManagerByClaimRep = function () {
        $.ajax({
            url: getManagerAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                ClaimRepId: $scope.MatterClaimInfo.ClaimHandlerId,

            },
            dataType: "json",
            success: function (result) {
                $('#ClaimManager').val(result[0].ManagerName);
                $scope.MatterClaimInfo.ClaimManager = result[0].ManagerName;
                $scope.MatterClaimInfo.ClaimManagerId = result[0].ManagerId;
            },
            error: function (result) {

            }
        });
    }

    $scope.UnAssignClaimHandlerSec = function () {
        $scope.MatterClaimInfo.ClaimHandlerSec = "";
        $scope.MatterClaimInfo.ClaimHandlerSecId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignClaimSupervisor = function () {
        $scope.MatterClaimInfo.ClaimSupervisor = "";
        $scope.MatterClaimInfo.ClaimSupervisorId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignClaimSupervisorSec = function () {
        $scope.MatterClaimInfo.ClaimSupervisorSec = "";
        $scope.MatterClaimInfo.ClaimSupervisorSecId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignClaimManager = function () {
        $scope.MatterClaimInfo.ClaimManager = "";
        $scope.MatterClaimInfo.ClaimManagerId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignClaimManagerSec = function () {
        $scope.MatterClaimInfo.ClaimManagerSec = "";
        $scope.MatterClaimInfo.ClaimManagerSecId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignJudge = function () {
        $scope.MatterVenueInfo.Judge = "";
        $scope.MatterVenueInfo.JudgeId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignProvider = function () {
        var listView = $("#LitVenueProviderlistView").data("kendoListView");
        listView.remove(listView.select());
        $scope.ClaimantProvider.splice(listView.select().index(), 1);
        $("#LitVenueProviderlistView").data("kendoListView").dataSource.read();
        if (!$("#claimant")[0].checked) {
            $('#LitVenuePlaintiff').text(ObjectToCommaDelimetString($scope.ClaimantProvider));
        }
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignPolicyContact = function () {
        $scope.MatterPolicyInfo.PolicyContact = "";
        $scope.MatterPolicyInfo.PolicyContactId = 0;
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.UnAssignOpposingCounsel = function () {
        if ($scope.showAddClaimantButtons) {
            $scope.newClaimantsDataSource.data().OpposingLawFirm = "";
            $scope.newClaimantsDataSource.data().OpposingCounselId = 0;
            $scope.newClaimantsDataSource.data().OpposingCounsel = "";

            $("#OpposingLawFirm").val("");
            $("#OppCounsel").val("");
        }
        else {
            $scope.OpposingCounsel = "";
            $scope.OpposingCounselId = 0;
            $scope.OpposingLawFirm = "";
            $("#OppCounsel").trigger("onchange");
        }
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.MatterChangesNotExist = function () {
        return angular.equals($scope.MatterData, $scope.InitialMatterData);
    }

    $scope.StatusChangesNotExist = function () {
        if (localStorageService.get("MatterInfoLawFirmValues") != null)
            return angular.equals($scope.MatterStatusInfo, localStorageService.get("MatterInfoLawFirmValues"));
        else
            return angular.equals($scope.MatterStatusInfo, $scope.InitialMatterStatusInfo);
    }

    $scope.VenueChangesNotExist = function () {
        return angular.equals($scope.MatterVenueInfo, $scope.InitialMatterVenueInfo);
    }

    $scope.ClaimInfoChangesNotExist = function () {
        return angular.equals($scope.MatterClaimInfo, $scope.InitialMatterClaimInfo);
    }

    $scope.ClaimantsChangesNotExist = function () {
        return angular.equals($scope.InitialSourceClaimantsGridData, $scope.sourceClaimantsGrid.data());
    }

    $scope.PolicyInfoChangesNotExist = function () {
        return angular.equals($scope.MatterPolicyInfo, $scope.InitialMatterPolicyInfo);
    }

    function RequiredFieldsCheck(section) {
        RequiredFieldsMissing = false;
        var MissingFieldList = [];
        //todo: LSS-10601 New claim number validation for Division SUMMIT
        let claimNumberValidationPattern = /^[a-zA-Z0-9_.-]+$/;
        if (localStorageService.get("DivisionName").toUpperCase() === "SUMMIT")
            claimNumberValidationPattern = /^\d{4}-\d{3}-\d{5}-\d{4}-\d{6}$/;

        var IsClaimNumberValid = claimNumberValidationPattern.test($scope.MatterClaimInfo.ClaimNumber.trim()) || $scope.MatterClaimInfo.ClaimNumber.trim() == '';
        if ($scope.RequiredFieldsList != null && $scope.RequiredFieldsList.length > 0 || !IsClaimNumberValid) {
            $.each($scope.RequiredFieldsList, function (index, item) {
                var ControlID = item.ControlID;
                var RealtedControlId = item.RelatedControlID;
                var element = $('#' + ControlID);
                var related = $('#' + RealtedControlId);
                var ControlName = item.ControlName;
                var Subsection = item.SubSection;

                var relatedRadio = $(element).parent().find('input:radio');
                var value = "";
                if (section != null && Subsection != section)
                    return;

                switch ($(element).prop("tagName")) {
                    case "INPUT":
                    case "TEXTAREA":
                        if (relatedRadio.length > 0) {
                            if ($("input:radio[name='" + element.attr('name') + "']:checked").length > 0)
                                value = "selected";
                            break;
                        }
                        value = $('#' + element.attr('id')).val();
                        break;
                    case "SELECT":
                        value = $('#' + element.attr('id')).val() == '0' ? "" : $('#' + element.attr('id')).val();
                        break;
                }
                if (value === "") {
                    element.addClass('missingRequired');
                    if (related[0] !== undefined)
                        MissingFieldList.push(related[0].innerText);
                }
                else {
                    element.removeClass('missingRequired');
                }
            });

            if (MissingFieldList.length > 0 || !IsClaimNumberValid) {
                RequiredFieldsMissing = true;
                var message = "";
                //todo: LSS - 10601
                if (!IsClaimNumberValid) {
                    if (localStorageService.get("DivisionName").toUpperCase() === "SUMMIT")
                        message += "Invalid fields:<br/> Claim Number must be numeric and 26 chars length in XXXX-XXX-XXXXX-XXXX-XXXXXX format.<br/>";
                    else
                        message += "Invalid fields:<br/> Claim number is not valid. It can only contain Letters, Numbers and Special chars ( _ and - ).<br/>";
                }

                if (MissingFieldList.length > 0) {
                    message += "Missing required fields:<br/>";
                    for (var i = 0; i < MissingFieldList.length; i++) {
                        message += MissingFieldList[i] + "<br/>";
                    }
                }
                bootbox.alert({
                    message: message,
                    title: "Validation Error"
                });
            }
        }
    }

    $scope.lobvalidationcheck = function () {
        $scope.lobcheck = true;
        if ($scope.DataexchangeConfig == "OFF") {

            $scope.lobcheck = true;
        }
        else {
            var matPolicyInfo = angular.copy($scope.MatterPolicyInfo);
            matPolicyInfo.LineOfBusinessDetails.LineOfBusiness = [];

            for (var i = 0; i < $scope.sourceClaimantsGrid.data().length; i++) {
                if ($scope.sourceClaimantsGrid.options.data[i].PrimaryClaimantInd === "Yes") {

                    var ReserveTypeValues = $scope.sourceClaimantsGrid.data()[i].CoverageDetails;

                    for (var j = 0; j < ReserveTypeValues.length; j++) {
                        var reservetypecheck = "#cvchk_" + ReserveTypeValues[j].CoverageID;

                        if ($(reservetypecheck).prop("checked")) {

                            $scope.ReserveTypeValue = ReserveTypeValues[j].ReserveType;
                            break;
                        }
                        else if (ReserveTypeValues[j].IsPrimaryCoverage === true)
                            $scope.ReserveTypeValue = ReserveTypeValues[j].ReserveType;
                    }
                }
            }
            
            $.ajax({
                url: checkIfReserveValidationAppliedforMatterAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    matterId: _matterId,
                    LobCode: $scope.MatterPolicyInfo.LineOfBusinessDetails.SelectedItem,
                    claimUnit: $scope.MatterClaimInfo.ClaimDept,
                    vComp: ($scope.MatterData.Vco) ? "Y" : "N",
                    ReserveType: $scope.ReserveTypeValue
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    if (result == 0) {
                        $scope.lobcheck = false;
                        showLssNotification("", $scope.Labels.SubmitLobcombination, 'Warning');
                    }
                    else {
                        $scope.lobcheck = true;
                    }
                },
                error: function (result) {
                }
            });
        }
    }
    $scope.SaveMatter = function (value) {
        var AttorneytComboBox = $('#AttorneyTypeCtrl').data("kendoComboBox");
        $scope.attorneyval = AttorneytComboBox.value();
        if (typeof AttorneytComboBox.selectedIndex === 'undefined' || AttorneytComboBox.selectedIndex === -1 && $scope.attorneyval !== "") {

            bootbox.alert({ message: "Invalid AttorneyType", title: $scope.Labels.LegalSolutionsSuite });
            AttorneytComboBox.text("");
            return;
        }
        $scope.lobvalidationcheck();
        if ($scope.lobcheck == true) {
            $scope.SaveSelectProcessingOption();
            if ($scope.CheckBillingDetailsIsSaveorNot() == "0") {
                if (!$scope.isclosematter) {
                    return;
                }
                try {
                    RequiredFieldsCheck(null);
                    if (!RequiredFieldsMissing) {
                        if (validator.validate() && $scope.ClaimValidator.validate()) {
                            if (!$scope.MatterChangesNotExist()) {
                                $scope.SaveMatterSearch(false);
                            }
                            if (!$scope.StatusChangesNotExist()) {
                                $scope.SaveFirmStatus(false);
                            }
                            if (!$scope.ClaimInfoChangesNotExist()) {
                                $scope.SaveClaimInfo(false);
                            }
                            if ($scope.SendStrategyEmail) {
                                NotifyLeadAttorneyOnStrategyChange($scope.MatterClaimInfo.StrategyDetails.SelectedItem);
                            }
                            
                            if (!$scope.ClaimantsChangesNotExist()) {
                                $scope.SaveClaimants(false);
                            }
                            if (!$scope.PolicyInfoChangesNotExist()) {
                                $scope.SavePolicyInfo(false);
                            }
                            if (!$scope.VenueChangesNotExist()) {
                                $scope.SaveCountryStatus(false);
                            }
                            if (value === true && (
                                !$scope.MatterChangesNotExist() ||
                                !$scope.StatusChangesNotExist() ||
                                !$scope.ClaimInfoChangesNotExist() || //Added code for JIRA # 4750 - Push data in case of claim info changes.
                                !$scope.ClaimantsChangesNotExist() ||
                                !$scope.PolicyInfoChangesNotExist() ||
                                !$scope.VenueChangesNotExist())) {

                                $timeout(function () {
                                    dataExchangeMessage = PushDataIfRequired();
                                }, 2000);


                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage + dataExchangeMessage);
                            }
                            //showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage);
                        }
                    }
                }
                catch (ex) {

                }
            }
            else {
                if (!$scope.NonPanelDivInd) {
                    bootbox.dialog({
                        message: 'Billing details are not saved, please save the Billing Details and retry.',
                        title: $scope.Labels.LegalSolutionsSuite,
                        buttons: {
                            Yes: {
                                label: $scope.lblCommon.lblCOk,
                                callback: function () {
                                    //$scope.matterInfoSource.read();
                                }
                            }
                        }
                    });
                }
            }
        }
    }

    function PushDataIfRequired() {
        var errorMessage = "";

        $.ajax({
            url: PushDataIfRequiredAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                sMatterId: _matterId,
            },
            dataType: "json",
            async: false,
            dataType: "json",
            success: function (result) {
                if (result != "") {
                    errorMessage = "<br/>" + result;
                    showLssMessage($scope.Labels.LegalSolutionsSuite, "Data Exchange Failed." + errorMessage, "warning", true);//Added code to show DX error message on matter save.
                }
            },
            error: function (result) {
                errorMessage = "<br/>" + result.responseText
                showLssMessage($scope.Labels.LegalSolutionsSuite, "Data Exchange Failed." + result.responseText, "warning", true);//Added code to show DX error message on matter save.
            }
        });
        return errorMessage;
    }

    $scope.CancelMatterSearch = function () {
        $scope.MatterData = angular.copy($scope.InitialMatterData);
    }

    $scope.CancelFirmStatus = function () {
        $scope.MatterStatusInfo = angular.copy($scope.InitialMatterStatusInfo);

        var attorneyTypeCtrl = $('#AttorneyTypeCtrl').data("kendoComboBox");
        if ((attorneyTypeCtrl !== undefined) && (attorneyTypeCtrl !== null)) {
            attorneyTypeCtrl.select(function (dataItem) {
                return dataItem.Id === $scope.MatterStatusInfo.AttorneyTypes.SelectedItem;
            });
        }

        var lfOfficeCtrl = $('#LFOfficeCtrl').data("kendoComboBox");
        if ((lfOfficeCtrl !== undefined) && (lfOfficeCtrl !== null)) {
            lfOfficeCtrl.select(function (dataItem) {
                return dataItem.OfficeId === $scope.MatterStatusInfo.LFOffices.SelectedItem;
            });
        }
        $('#UnauditedFees').kendoNumericTextBox({
            value: ""
        });
        $('#UnauditedExpenses').kendoNumericTextBox({
            value: ""
        });
    }

    $scope.CancelClaimInfo = function () {
        $scope.MatterClaimInfo = angular.copy($scope.InitialMatterClaimInfo);
        $('#Share').data("kendoNumericTextBox").value($scope.MatterClaimInfo.Share);

        var LossCountryCtrl = $('#LossCountry').data("kendoComboBox");
        if ((LossCountryCtrl !== undefined) && (LossCountryCtrl !== null)) {
            LossCountryCtrl.select(function (dataItem) {
                return dataItem.CountryID === $scope.MatterClaimInfo.CountryDetails.SelectedItem;
            });
        }

        var LossStateCtrl = $('#LossState').data("kendoComboBox");
        if ((LossStateCtrl !== undefined) && (LossStateCtrl !== null)) {
            LossStateCtrl.setDataSource($scope.MatterClaimInfo.StateDetails.States);

            $('#LossState').data("kendoComboBox").select(function (dataItem) {
                return dataItem.StateId === String($scope.MatterClaimInfo.StateDetails.SelectedItem);
            });
        }

        var LossCountyCtrl = $('#LossCounty').data("kendoComboBox");
        if ((LossCountyCtrl !== undefined) && (LossCountyCtrl !== null)) {

            LossCountyCtrl.setDataSource($scope.MatterClaimInfo.CountyDetails.Counties);

            LossCountyCtrl.select(function (dataItem) {
                return dataItem.Id === $scope.MatterClaimInfo.CountyDetails.SelectedItem;
            });
        }

        var ClaimStatusCtrl = $('#ClaimStatus').data("kendoComboBox");
        if ((ClaimStatusCtrl !== undefined) && (ClaimStatusCtrl !== null)) {

            ClaimStatusCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.MatterClaimInfo.ClaimStatusDetails.SelectedItem;
            });
        }

    }

    $scope.CancelCountryStatus = function () {
        $scope.MatterVenueInfo = angular.copy($scope.InitialMatterVenueInfo);
        var jurisdictionCtrl = $('#LitVenueJurisdiction').data("kendoComboBox");
        if ((jurisdictionCtrl !== undefined) && (jurisdictionCtrl !== null)) {
            jurisdictionCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.JurisdictionSelectedItem;
            });
            jurisdictionCtrl.bind('select', $scope.VenueJurisdictionComboBoxOnSelect);
        }
        var jurisTypeCtrl = $('#LitVenueJurisType').data("kendoComboBox");
        if ((jurisTypeCtrl !== undefined) && (jurisTypeCtrl !== null)) {
            jurisTypeCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.JurisTypeSelectedItem;
            });
            jurisTypeCtrl.bind('select', $scope.VenueJurisTypeComboBoxOnSelect);
        }

        var courtCtrl = $('#LitVenueCourt').data("kendoComboBox");
        if ((courtCtrl !== undefined) && (courtCtrl !== null)) {
            courtCtrl.select(function (dataItem) {
                return dataItem.Id.toString() === $scope.CourtsSelectedItem;
            });
            courtCtrl.bind('select', $scope.VenueCourtComboBoxOnSelect);
        }
        var venueStateCtrl = $('#LitVenueState').data("kendoComboBox");
        if ((venueStateCtrl !== undefined) && (venueStateCtrl !== null)) {
            venueStateCtrl.select(function (dataItem) {
                return dataItem.StateId == $scope.VenueStateSelectedItem;
            });
            venueStateCtrl.bind('select', $scope.VenueStateComboBoxOnSelect);
        }
        var districtCtrl = $('#LitVenueFedDistrict').data("kendoComboBox");
        if ((districtCtrl !== undefined) && (districtCtrl !== null)) {
            districtCtrl.select(function (dataItem) {
                return dataItem.Id == $scope.DistrictsSelectedItem;
            });
            districtCtrl.bind('select', $scope.VenueFedDistrictComboBoxOnSelect);
        }
        var venueCountyCtrl = $('#LitVenueCounty').data("kendoComboBox");
        if ((venueCountyCtrl !== undefined) && (venueCountyCtrl !== null)) {
            venueCountyCtrl.select(function (dataItem) {
                return dataItem.Id === $scope.VenueCountySelectedItem;
            });
            venueCountyCtrl.bind('select', $scope.VenueCountyComboBoxOnSelect);
        }

        var ClaimantProviderdataSource = new kendo.data.DataSource({
            data: $scope.MatterVenueInfo.Provider
        });
        $("#LitVenueProviderlistView").kendoListView({
            dataSource: ClaimantProviderdataSource,
            template: "<div>#:NAME#</div>",
            selectable: true,
            autoBind: false
        });
        ClaimantProviderdataSource.read();
        $scope.ClaimantProvider = $scope.MatterVenueInfo.Provider;

        $scope.DateOfservice = $scope.MatterVenueInfo.DateofService;
        $('#txtDateOfservice').val($scope.MatterVenueInfo.DateofService);
    }

    $scope.CancelPolicyInfo = function () {
        $scope.MatterPolicyInfo = angular.copy($scope.InitialMatterPolicyInfo);
        var UWDCtrl = $('#MiPolUwd').data("kendoComboBox");
        if ((UWDCtrl !== undefined) && (UWDCtrl !== null)) {
            UWDCtrl.select(function (dataItem) {
                return dataItem.DivisionCode === $scope.UnderwritingDivisionsSelectedItem;
            });
            UWDCtrl.bind('select', $scope.UWDComboBoxOnSelect);
        }

        var LOBCtrl = $('#MiPolLob').data("kendoComboBox");
        if ((LOBCtrl !== undefined) && (LOBCtrl !== null)) {
            LOBCtrl.select(function (dataItem) {
                return dataItem.Code === $scope.LOBSelectedItem;
            });
            LOBCtrl.bind('select', $scope.LobComboBoxOnSelect);
        }

        var ProgCtrl = $('#MiPolProg').data("kendoComboBox");
        if ((ProgCtrl !== undefined) && (ProgCtrl !== null)) {
            ProgCtrl.select(function (dataItem) {
                return dataItem.ProgramNameId === $scope.ProgramNamesSelectedItem;
            });
            ProgCtrl.bind('select', $scope.ProgComboBoxOnSelect);
        }
    }

    $scope.SaveMatterSearch = function (bMaster) {
        $scope.SaveSelectProcessingOption();
        if ($scope.VisibleMiMatAssignedAuditor)
            $scope.MatterData.SelectedAuditor = $("#MiMatAssignedAuditor").val();

        if ($scope.CheckBillingDetailsIsSaveorNot() == "0") {
            RequiredFieldsCheck('basic');
            if (!RequiredFieldsMissing) {
                if (!$scope.MatterChangesNotExist()) {
                    var saveCallback = function () {
                        if (validator.validate()) {
                            var matData = angular.copy($scope.MatterData);
                            matData.DivionAndOffice = [];
                            $.ajax({
                                url: updateMatterDataAPI,
                                type: 'POST',
                                contentType: "application/json",
                                data: JSON.stringify({
                                    envId: localStorageService.get("userProfileData").EnvId,
                                    matterId: _matterId,
                                    empId: localStorageService.get("userProfileData").EmployeeId,
                                    matterData: matData
                                }),
                                dataType: "json",
                                success: function (result) {
                                    $scope.InitialMatterData = angular.copy($scope.MatterData);
                                    if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                        $scope.$apply();
                                    }
                                    if ($scope.VisibleMiMatAssignedAuditor) {
                                        if ($scope.MatterData.SelectedAuditor == localStorageService.get("userProfileData").EmployeeId) {
                                            $scope.disableMiMatAssignedAuditor = true;
                                        }
                                    }
                                    if ($scope.currentPanelId !== "AssignMatter") {
                                        if (!bMaster) showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage + dataExchangeMessage);
                                        var currentPageTemplate = $route.current.templateUrl;
                                        $templateCache.remove(currentPageTemplate);
                                        $route.reload();
                                    }
                                },
                                error: function (result) {
                                    if (!bMaster) showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText); else throw (result.responseText);
                                }
                            });
                        }
                    }
                    saveCallback();
                    //if (bMaster) {
                    //    RequiredFieldsCheck('basic');
                    //    if (!RequiredFieldsMissing)
                    //        saveCallback();
                    //    //commonLssService.checkRequiredFields({
                    //    //    subSection: 'basic',
                    //    //    callback: saveCallback
                    //    //})
                    //}
                    //else
                    //    saveCallback();
                }
            }
        }
        else {

            if (!$scope.NonPanelDivInd) {
                bootbox.dialog({
                    message: 'Billing details are not saved, please save the Billing Details and retry.',
                    title: $scope.Labels.LegalSolutionsSuite,
                    buttons: {
                        Yes: {
                            label: $scope.lblCommon.lblCOk,
                            callback: function () {
                                //$scope.matterInfoSource.read();
                            }
                        }
                    }
                });
            }

        }
    }

    var relTOSubrogationInd = '';
    $scope.SaveFirmStatus = function (bMaster) {
        var saveCallback = function () {
            if ($scope.MatterStatusInfo.relTOSubrogationInd === true) { relTOSubrogationInd = 'T'; }
            else if ($scope.MatterStatusInfo.relTOSubrogationInd === false) { relTOSubrogationInd = 'F'; }
            else { relTOSubrogationInd = ''; }

            var MSAttorneyType = 0;
            if ($scope.MatterStatusInfo.FirmId !== 0) {
                MSAttorneyType = $scope.MatterStatusInfo.AttorneyType || 0
            }


            var MatterInfoLawFirmValues = {
                "DateAssigned": new String($scope.MatterStatusInfo.DateAssigned),
                "FirmStatusId": new Number($scope.MatterStatusInfo.FirmStatusId),
                "OfficeId": new Number($scope.MatterStatusInfo.OfficeId),
                "ContactId": new Number($scope.MatterStatusInfo.ContactId),
                "LeadAttorneyId": new Number($scope.MatterStatusInfo.LeadAttorneyId),
                "AttorneyType": new Number(MSAttorneyType),
                "DateAcceptedDeclined": new String($scope.MatterStatusInfo.DateAcceptedDeclined),
                "LawfirmCaseNumber": new String($scope.MatterStatusInfo.LawfirmCaseNumber), //JIRA # 4749 - Changed LawFirmCaseNumber from Int to  String
                "UnauditedFees": new Number($scope.MatterStatusInfo.UnauditedFees),
                "UnauditedExpenses": new Number($scope.MatterStatusInfo.UnauditedExpenses),
                "FirmId": new Number($scope.MatterStatusInfo.FirmId),
                "relTOSubrogationInd": new String(relTOSubrogationInd),
                "VPApproverID": new Number($scope.MatterStatusInfo.VPApproverID),
                "VPApprovalDate": $scope.MatterStatusInfo.VPApprovalDate
            };
            localStorageService.add("MatterInfoLawFirmValues", MatterInfoLawFirmValues);
            var ActionCd = $scope.MatterStatusInfo.ActitionCd;
            if ($scope.previousFirmId != 0)
                _firmId = $scope.previousFirmId;
            else
                _firmId = $scope.MatterStatusInfo.FirmId;
            if ($scope.MatterStatusInfo.FirmId == 0 && $scope.MatterStatusInfo.ActitionCd == "I")
                ActionCd = "U";
            // if (!$scope.StatusChangesNotExist()) {
            $.ajax({
                url: updateMatterFirmStatusAPI,
                async: false,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    sActionCd: ActionCd,
                    matterId: _matterId,
                    firmId: _firmId,
                    empId: localStorageService.get("userProfileData").EmployeeId,
                    matterFirmStatusInfo: JSON.stringify(MatterInfoLawFirmValues)
                },
                dataType: "json",
                success: function (result) {
                    $scope.InitialMatterStatusInfo = angular.copy($scope.MatterStatusInfo);
                    if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                    $scope.matterInfoSource.read();
                    //bootbox.dialog({
                    //    message: $scope.Labels.SaveMessage,
                    //    title: $scope.Labels.LegalSolutionsSuite,
                    //    buttons: {
                    //        Yes: {
                    //            label: "Ok",
                    //            callback: function () {
                    //                $scope.matterInfoSource.read();
                    //            }
                    //        }
                    //    }
                    //});

                    if ($scope.currentPanelId !== "AssignMatter") {
                        if (!bMaster) showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage + dataExchangeMessage);
                        var currentPageTemplate = $route.current.templateUrl;
                        $templateCache.remove(currentPageTemplate);
                        $route.reload();
                    }
                },
                error: function (result) {
                    if (!bMaster) showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText); else throw (result.responseText);
                }
            });
        }


        if (bMaster) {
            RequiredFieldsCheck(null);
            if (!RequiredFieldsMissing)
                saveCallback();

            //commonLssService.checkRequiredFields({
            //    subSection: 'status',
            //    callback: saveCallback
            //})
        }
        else
            saveCallback();
    }
    //}

    $scope.SaveCountryStatus = function (bMaster) {
        $scope.MatterVenueInfo.DateofService = $('#txtDateOfservice').val();
        RequiredFieldsCheck('lit');
        if (!RequiredFieldsMissing) {
            if (!$scope.VenueChangesNotExist()) {
                $("#countryListView").find("#divShieldPanel").show();
                var saveCallback = function () {
                    if ($scope.MatterVenueInfo.JudgeId == '') { $scope.MatterVenueInfo.JudgeId = 0; }
                    if ($scope.CountryInfoValidator.validate()) {
                        var auditorReviewed;
                        if ($scope.InitialMatterData.AuditorReviewed = true)
                            auditorReviewed = "Y";
                        else
                            auditorReviewed = "N";

                        $scope.MatterVenueInfo.CountryDetails.Countries = [];
                        $scope.MatterVenueInfo.CountyDetails.Counties = [];
                        $scope.MatterVenueInfo.CourtDetails.Courts = [];
                        $scope.MatterVenueInfo.DistrictDetails.Districts = [];
                        $scope.MatterVenueInfo.JurisTypeDetails.JurisTypes = [];
                        $scope.MatterVenueInfo.JurisdictDetails.Jurisdictions = [];
                        $scope.MatterVenueInfo.StateProvDetails.States = [];
                        $scope.MatterVenueInfo.Provider = $scope.ClaimantProvider;

                        if ($scope.InitialMatterStatusInfo.UnauditedFees === null)
                            $scope.InitialMatterStatusInfo.UnauditedFees = 0;

                        if ($scope.InitialMatterStatusInfo.UnauditedExpenses === null)
                            $scope.InitialMatterStatusInfo.UnauditedExpenses = 0;

                        if ($scope.MatterStatusInfo.UnauditedFees === null)
                            $scope.MatterStatusInfo.UnauditedFees = 0;

                        if ($scope.MatterStatusInfo.UnauditedExpenses === null)
                            $scope.MatterStatusInfo.UnauditedExpenses = 0;

                        if (typeof $scope.MatterVenueInfo.ProviderId.length === "undefined")
                            $scope.MatterVenueInfo.ProviderId = [$scope.MatterVenueInfo.ProviderId];
                        //$scope.MatterVenueInfo.Provider = $scope.ClaimantProvider;

                        if ($("#claimant")[0].checked) {
                            if (typeof $scope.ClaimantPlaintiff !== "undefined") {
                                $scope.MatterVenueInfo.Plaintiff = $scope.ClaimantPlaintiff;
                            }
                        }
                        else {
                            if (typeof $scope.ClaimantProvider !== "undefined") {
                                if ($scope.ClaimantProvider.length > 0) {
                                    $scope.MatterVenueInfo.Plaintiff = ObjectToCommaDelimetString($scope.ClaimantProvider);
                                }
                                // $scope.MatterVenueInfo.Plaintiff = $scope.ClaimantProvider;
                            }
                        }
                        var sharePct = parseFloat($scope.InitialMatterClaimInfo.Share);
                        if (!isNaN(sharePct)) {
                            sharePct = sharePct / 100;
                        }
                        $.ajax({
                            url: updateMatterVenueAPI,
                            data: {
                                envId: localStorageService.get("userProfileData").EnvId,
                                matterId: _matterId,
                                empId: localStorageService.get("userProfileData").EmployeeId,
                                matterVenueInfo: angular.toJson($scope.MatterVenueInfo),
                                divisionId: $scope.MatterData.DivisionId,
                                divisionOfficeId: $scope.MatterData.DivisionOfficeId,
                                matterName: $scope.InitialMatterData.MatterName,
                                occurrenceId: _matOccId,
                                policyContactId: $scope.InitialMatterPolicyInfo.PolicyContactId,
                                addedByCmInd: $scope.InitialMatterData.PreExistingMatter,
                                lawFirmMatterId: $scope.MatterStatusInfo.LawfirmCaseNumber,
                                unauditedFees: $scope.MatterStatusInfo.UnauditedFees,
                                unauditedExpenses: $scope.MatterStatusInfo.UnauditedExpenses,
                                auditorReviewedInd: auditorReviewed,
                                suitAgainstCoInd: ($scope.MatterData.Vco) ? "Y" : "N",
                                sharePct: sharePct
                            },
                            dataType: "json",
                            success: function (result) {
                                $scope.InitialMatterVenueInfo = angular.copy($scope.MatterVenueInfo);

                                if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }
                                if ($scope.currentPanelId !== "AssignMatter") {
                                    if (!bMaster) showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage + dataExchangeMessage);
                                    else
                                        showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.lblVenueSave + dataExchangeMessage, "success");
                                    var currentPageTemplate = $route.current.templateUrl;
                                    $templateCache.remove(currentPageTemplate);
                                    //$route.reload();
                                }

                                $("#countryListView").find("#divShieldPanel").hide();
                            },
                            error: function (result) {
                                $("#countryListView").find("#divShieldPanel").hide();
                                if (!bMaster) showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText); else throw (result.responseText);
                            }
                        });
                    }
                }
                saveCallback();

                //if (bMaster) {
                //    RequiredFieldsCheck('lit');
                //    if (!RequiredFieldsMissing)
                //        saveCallback();
                //    //commonLssService.checkRequiredFields({
                //    //    subSection: 'policy',
                //    //    callback: saveCallback
                //    //})
                //}
                //else
                //    saveCallback();
            }
        }
    }


    $scope.UnauditedExpenses_click = function () {
        if ($scope.MatterStatusInfo.UnauditedExpenses < 0) {
            $("#UnauditedExpenses").kendoNumericTextBox({
                format: "(##)",
                decimals: 2,
                step: 1
            });
        }
        else {
            $("#UnauditedExpenses").kendoNumericTextBox({
                format: "n",
                decimals: 2,
                step: 1
            });
        }
    }
    $scope.SaveClaimInfo = function (bMaster) {
        RequiredFieldsCheck('claim');
        if (!RequiredFieldsMissing) {
            if (!$scope.ClaimInfoChangesNotExist()) {
                $("#claimListView").find("#divShieldPanel").show();
                var saveCallback = function () {
                    if ($scope.ClaimValidator.validate()) {
                        var matClaimInfo = angular.copy($scope.MatterClaimInfo);
                        matClaimInfo.CountyDetails.Counties = [];
                        matClaimInfo.CountryDetails.Countries = [];
                        matClaimInfo.StateDetails.States = [];
                        var strPriSecMessage = "";
                        if (matClaimInfo.ClaimHandlerSecId != '' && matClaimInfo.ClaimHandlerId != '' && matClaimInfo.ClaimHandlerSecId == matClaimInfo.ClaimHandlerId) {
                            strPriSecMessage = strPriSecMessage + "\n \u2022 Please enter different claim reps for primary and secondary.";
                            //showLssMessage($scope.Labels.LegalSolutionsSuite, "\n \u2022 Please enter different claim reps for primary and secondary.  \n .");
                            $scope.UnAssignClaimHandlerSec();
                            //return;
                        }
                        if (matClaimInfo.ClaimHandlerSecId == '') { matClaimInfo.ClaimHandlerSecId = 0; }
                        if (matClaimInfo.ClaimHandlerId == '') { matClaimInfo.ClaimHandlerId = 0; }
                        if (matClaimInfo.ClaimSupervisorSecId == '') { matClaimInfo.ClaimSupervisorSecId = 0; }
                        if (matClaimInfo.ClaimSupervisorId == '') { matClaimInfo.ClaimSupervisorId = 0; }
                        if (matClaimInfo.ClaimManagerSecId == '') { matClaimInfo.ClaimManagerSecId = 0; }
                        if (matClaimInfo.ClaimManagerId == '') { matClaimInfo.ClaimManagerId = 0; }

                        if (matClaimInfo.ClaimSupervisorSecId != '' && matClaimInfo.ClaimSupervisorId != '' && matClaimInfo.ClaimSupervisorSecId == matClaimInfo.ClaimSupervisorId) {
                            strPriSecMessage = strPriSecMessage + "<br/> \u2022 Please enter different claim supervisors for primary and secondary.";
                            //showLssMessage($scope.Labels.LegalSolutionsSuite, "Please enter different claim supervisors for primary and secondary.  <br/> test.");
                            $scope.UnAssignClaimSupervisorSec();
                            // return;
                        }

                        if (matClaimInfo.ClaimManagerSecId != '' && matClaimInfo.ClaimManagerId != '' && matClaimInfo.ClaimManagerSecId == matClaimInfo.ClaimManagerId) {
                            strPriSecMessage = strPriSecMessage + "<br/> \u2022 Please enter different claim managers for primary and secondary.";
                            //showLssMessage($scope.Labels.LegalSolutionsSuite, "Please enter different claim managers for primary and secondary.");
                            $scope.UnAssignClaimManagerSec();
                            //return;
                        }

                        if (strPriSecMessage != "") {
                            showLssMessage($scope.Labels.LegalSolutionsSuite, strPriSecMessage);
                            return;
                        }

                    }
                    $.ajax({
                        url: updateMatterClaimInfoAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            matterId: _matterId,
                            empId: localStorageService.get("userProfileData").EmployeeId,
                            matOccId: _matOccId,
                            matterClaimInfo: angular.toJson(matClaimInfo)
                        },
                        dataType: "json",
                        success: function (result) {
                            $scope.InitialMatterClaimInfo = angular.copy($scope.MatterClaimInfo);
                            if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                            if ($scope.currentPanelId !== "AssignMatter") {
                                if (!bMaster) showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage + dataExchangeMessage);
                                else
                                    showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.lblClaimSave + dataExchangeMessage, "success");
                                var currentPageTemplate = $route.current.templateUrl;
                                $templateCache.remove(currentPageTemplate);
                                //$route.reload();
                            }

                            $("#claimListView").find("#divShieldPanel").hide();
                        },
                        error: function (result) {
                            $("#claimListView").find("#divShieldPanel").hide();
                            if (!bMaster) showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText); else throw (result.responseText);
                        }
                    });
                }

                saveCallback();
                //if (bMaster) {
                //    RequiredFieldsCheck('claim');
                //    if (!RequiredFieldsMissing)
                //        saveCallback();
                //    //commonLssService.checkRequiredFields({
                //    //    subSection: 'claim',
                //    //    callback: saveCallback
                //    //})
                //}
                //else
                //    saveCallback();
            }
        }
    }
    function NotifyLeadAttorneyOnStrategyChange(StrategyId) {
        var subject = "Strategy update for Matter ID" + ": " + _matterId + " " + "- please review plan and budget"
        var FromAdr = commonLssService.getEmailFromAddress(localStorageService.get("userProfileData").UserEmail);
        var ToAdr = $scope.MatterStatusInfo.LeadAttorneyEmail;
        if (ToAdr == '' || ToAdr == null) {
            var officedata = $scope.MatterStatusInfo.LFOffices.listLFOffice;
            for (var i = 0; i < officedata.length; i++) {
                if (officedata[i].OfficeId == $scope.MatterStatusInfo.LFOffices.SelectedItem) {
                    ToAdr = officedata[i].EmailAddress;
                    break;
                }
            }
        }
        if (ToAdr != '' && ToAdr != null) {
            $.ajax({
                url: NotifyLeadAttorneyOnStrategyChangeAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    ToEmailAdr: ToAdr,
                    FromAdr: FromAdr,
                    Subject: subject,
                    StrategyId: StrategyId,
                    MatterId: _matterId,
                },
                dataType: "json",
                success: function (result) {
                },
                error: function (result) {
                }
            });
        }

    }

    $scope.SavePolicyInfo = function (bMaster) {
        RequiredFieldsCheck('policy');
        if (!RequiredFieldsMissing) {
            if (!$scope.PolicyInfoChangesNotExist()) {
                $("#policyListView").find("#divShieldPanel").show();
                var saveCallback = function () {
                    var matPolicyInfo = angular.copy($scope.MatterPolicyInfo);
                    if (matPolicyInfo.PolicyContactId == '') { matPolicyInfo.PolicyContactId = 0; }
                    matPolicyInfo.UnderwritingDivDetails.UnderwritingDivisions = [];
                    matPolicyInfo.LineOfBusinessDetails.LineOfBusiness = [];
                    if (matPolicyInfo.UnderwritingDivDetails.SelectedItem === null || matPolicyInfo.UnderwritingDivDetails.SelectedItem === undefined)
                        matPolicyInfo.UnderwritingDivDetails.SelectedItem = '';
                    matPolicyInfo.ProgramNameDetails.ProgramNames = [];
                    $.ajax({

                        url: updateMatterPolicyInfoAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            matterId: _matterId,
                            matOccId: _matOccId,
                            matterPolicyInfo: angular.toJson(matPolicyInfo)
                        },
                        dataType: "json",
                        success: function (result) {
                            $scope.InitialMatterPolicyInfo = angular.copy($scope.MatterPolicyInfo);
                            if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                            if ($scope.currentPanelId !== "AssignMatter") {
                                if (!bMaster) showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage + dataExchangeMessage);
                                else
                                    showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.lblPolicySave + dataExchangeMessage, "success");
                                var currentPageTemplate = $route.current.templateUrl;
                                $templateCache.remove(currentPageTemplate);
                                //$route.reload();
                            }

                            $("#policyListView").find("#divShieldPanel").hide();
                        },
                        error: function (result) {
                            $("#policyListView").find("#divShieldPanel").hide();
                            if (!bMaster) showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText); else throw (result.responseText);
                        }
                    });
                }
                saveCallback();
                //if (bMaster) {
                //    RequiredFieldsCheck('policy');
                //    if (!RequiredFieldsMissing)
                //        saveCallback();
                //    //commonLssService.checkRequiredFields({
                //    //    subSection: 'policy',
                //    //    callback: saveCallback
                //    //})
                //}
                //else
                //    saveCallback();
            }
        }
    }

    $scope.SaveClaimants = function (bMaster) {
        if (!$scope.ClaimantsChangesNotExist()) {
            $("#claimantsPanel").find("#divShieldPanel").show();
            var successMsg = "";
            var errorMsg = "";
            var errorOccurred;
            var primaryclaimentval = true;
            for (var i = 0; i < $scope.sourceClaimantsGrid.data().length; i++) {

                var reserveSplitVal = false;
                $scope.TotalSplitPct = 0;
                $scope.PrimaryCoverage = 0;
                errorOccurred = false;
                if (primaryclaimentval == true) {
                    if ($scope.sourceClaimantsGrid.data()[i].PrimaryClaimant === true) {

                        primaryclaimentval = false;
                    }
                }
                else {
                    $scope.sourceClaimantsGrid.data()[i].PrimaryClaimant = primaryclaimentval;

                }
                $scope.PrimaryCoverage = $scope.sourceClaimantsGrid.data()[i].PrimaryCoverageId;
                var claimData = angular.copy($scope.sourceClaimantsGrid.data()[i]);
                claimData.CoverageDetails = [];
                claimData.SymbolDetails.Symbols = [];
                claimData.IssueDisputeDetails.IssueDisputes = [];
                claimData.SpecialityDetails.CaseTypes = [];
                reserveSplitVal = claimData.ReserveSpiltInd;
                var coverageData = $scope.sourceClaimantsGrid.data()[i].CoverageDetails;

                //var coverageData = $scope.sourceCoverage.data();
                var sCoverageData = "";
                for (var j = 0; j < coverageData.length; j++) {
                    if (!coverageData[j].CoverageID) {
                        coverageData[j].CoverageID = 0;
                    }
                    if (coverageData[j].AccidentType === null) {
                        coverageData[j].AccidentType = { Id: 0, Description: "" };
                    }
                    if (coverageData[j].Severity === null) {
                        coverageData[j].Severity = { Code: "" };
                    } else if (coverageData[j].Severity.Code === null) {
                        coverageData[j].Severity.Code = "";
                    }
                    if (coverageData[j].AccidentType === null) {
                        coverageData[j].AccidentType = { Id: 0 };
                    } else if (coverageData[j].AccidentType.Id === undefined) {
                        coverageData[j].AccidentType.Id = 0;
                    }
                    var primaryCov = false;
                    $('#coverageGrid .k-grid-content').find('input[type=checkbox]').each(function (index, element) {
                        if ((element.id == 'cvchk_' + coverageData[j].CoverageID) && element.checked) {
                            primaryCov = true;
                        }
                    });

                    // If enable reserve split is checked, Get Total Split Percentage Value and set Primary Coverage as 0. 
                    // Else Save Split Percent as 0 and save Primary Coverage Value 
                    var splitPercent = $("#split_" + coverageData[j].CoverageID).val();
                    if (reserveSplitVal) {
                        $scope.PrimaryCoverage = 0;
                        $scope.TotalSplitPct = parseFloat($scope.TotalSplitPct) + parseFloat(splitPercent);
                    }
                    else {
                        if (primaryCov)
                            $scope.PrimaryCoverage = coverageData[j].CoverageID;
                        splitPercent = 0;
                    }

                    sCoverageData = sCoverageData + coverageData[j].CoverageID + '~' + primaryCov + '~' + coverageData[j].ClaimantCol.Id + '~' + coverageData[j].Severity.Code + '~' + coverageData[j].NatureOfInjury.Code + '~' + 'true' + '~' + coverageData[j].AccidentType.Id + '~' + splitPercent + '|';
                }
                sCoverageData = sCoverageData.substring(0, sCoverageData.length - 1);
                
                // Check for Matter Share Percent and Split percentage validations.
                var MatterSharePct = $('#Share').val();
                if (parseFloat($scope.TotalSplitPct).toFixed(2) == 0.00 && reserveSplitVal) {
                    errorOccurred = true;
                    errorMsg = $scope.Labels.SplitPercentZeroMsg;
                }
                else if ($scope.TotalSplitPct > MatterSharePct && reserveSplitVal) {
                    errorOccurred = true;
                    errorMsg = $scope.Labels.SplitGrSharePctMsg;
                }
                else if ($scope.TotalSplitPct < MatterSharePct && reserveSplitVal) {
                    errorOccurred = true;
                    errorMsg = $scope.Labels.SharePctGrSplitMsg;
                }
                //else if (sCoverageData.length > 0 && $scope.PrimaryCoverage <= 0 && bMaster) {
                //    errorOccurred = true;
                //    errorMsg = $scope.Labels.PrimaryCoverageValMsg; //'Please select a Primary coverage before proceeding.';
                //}
                else {
                    errorOccurred = false;
                    $scope.SaveClaimantError = false;
                }
                if (errorMsg !== "" && bMaster) {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, errorMsg);
                    $scope.SaveClaimantError = true;
                    return;
                }
                
                if ((coverageData.length > 0) && !errorOccurred) {
                    $.ajax({
                        url: updateMatterClaimCoveragesAPI,
                        async: false,
                        type: "POST",
                        data: {
                            matterId: _matterId,
                            claimantId: $scope.ClaimantsInfo[i].ClaimantId,
                            claimCoverages: sCoverageData
                        },
                        dataType: "json",
                        success: function (result) {
                            if (result > 0)
                                $scope.PrimaryCoverage = result;
                            console.log("updateMatterClaimCoveragesAPI success")
                        },
                        error: function (result) {
                            errorOccurred = true;
                            errorMsg = result.responseText;
                        }

                    });
                }
                if (errorOccurred === false) {
                    $.ajax({
                        url: updateMatterClaimantsAPI,
                        async: false,
                        type: "POST",
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            matterId: _matterId,
                            empId: localStorageService.get("userProfileData").EmployeeId,
                            primaryCovId: $scope.PrimaryCoverage,
                            matterClaimantInfo: angular.toJson(claimData)
                        },
                        dataType: "json",
                        success: function (result) {
                            $scope.RefreshClaimantsGrid();
                            console.log("updateMatterClaimantsAPI success")
                        }
                    });
                }

            }

            if ($scope.sourceClaimantsGrid.data().length > 0 && bMaster === false) {
                if (errorMsg !== "") {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, errorMsg);
                }
                else {
                    if ($scope.currentPanelId !== "AssignMatter") {
                        showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage + dataExchangeMessage);
                    }
                }
                $scope.RefreshClaimantsGrid();
            }

            if ($scope.currentPanelId !== "AssignMatter") {
                var currentPageTemplate = $route.current.templateUrl;
                $templateCache.remove(currentPageTemplate);
                //$route.reload();
            }

            $("#claimantsPanel").find("#divShieldPanel").hide();
        }

    }

    $scope.currentPanelId;
    $scope.getCurrentPanelId = function (id, $event) {
        if ($('#rd_ManagedMatter').is(":checked")) { localStorageService.add("isManagedMatter", "ManagedMatter"); } else {
            if (_popupIndicator == "ATTRating" && $scope.Option == "ManagedMatter" && !$('#rd_ManagedMatter').is(":checked")) { localStorageService.add("isManagedMatter", "ManagedMatter"); } else localStorageService.add("isManagedMatter", null);
        }
        if ($("#chk_budgeting").is(":checked")) {
            localStorageService.remove("BudgetingChecked");
            localStorageService.add("BudgetingChecked", "Y");
        }
        else {
            localStorageService.remove("BudgetingChecked");
            localStorageService.add("BudgetingChecked", "N");
        }

        if ($event)
            $event.preventDefault();
        if (id == "CaseAssesment" || id == "Staffing" || id == "Budget") {
            if (($scope.firmStatus !== 'Assigned' && $scope.MatterAcceptanceReq == 'Y') && $scope.Option == 'ManagedMatter') {
                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.lblAssignedMsg, 'danger');
                return;
            }
        }
        if (id == "AddClaimant" && $scope.ClaimInterfaceExists == "Y") {
            var resultCount = 0;
            $.ajax({
                url: getClaimantsForAdd,
                dataType: "json",
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    occId: localStorageService.get("_matOccId"),
                    empId: localStorageService.get("userProfileData").EmployeeId
                },
                async: false,
                cache: false,
                success: function (result) {
                    $scope.getClaimantsForAdd = result;
                    resultCount = result.length;
                },
                error: function (result) {
                }
            });

            if (resultCount == 0) {
                showLssNotification('Legal Solutions Suite', $scope.Labels.MsgNoClaimants, 'danger');
                return;
            }
        }

        $window.scrollTo(0, 0);

        if (id == "SaveMatter") {
            if ($scope.CheckBillingDetailsIsSaveorNot() == "0") {
                if ($scope.ClaimValidator.validate()) {
                    if ($scope.ParentCompanyName.trim().toUpperCase() === "AIG ZEUS" && _popupIndicator === "") {
                        bootbox.dialog({
                            message: $scope.Labels.lblAIGAlertMsg,
                            title: "Legal Solutions Suite",
                            buttons: {
                                Yes: {
                                    label: $scope.Labels.lblMatYesSave,
                                    callback: function () {
                                        $scope.SaveMatterMsg();
                                    }
                                },
                                No: {
                                    label: $scope.Labels.lblMatNoSave
                                }
                            }
                        });
                    }
                    else {
                        $scope.SaveMatterMsg();
                    }
                }
            } else {
                $scope.SaveMatter(true);
            }
        }
        else if (id == "ReopenMatter") {
            $scope.ReopenMatter();
        }
        else if (id == 'AssignMatter') {
            if ($scope.ClaimValidator.validate()) {

                var validationMsg;
                if ($scope.MatterStatusInfo.Firm == "" || $scope.MatterStatusInfo.Contact == "" || $scope.sourceClaimantsGrid.data().length <= 0) {
                    if ($scope.MatterStatusInfo.Firm == "")
                        validationMsg = $scope.Labels.FirmNameValidationMsg;
                    else if ($scope.MatterStatusInfo.Contact == "")
                        validationMsg = $scope.Labels.NoContactValidationMsg;
                    else
                        validationMsg = $scope.Labels.NoClaimantValidationMsg;
                    bootbox.alert({ message: validationMsg, buttons: { ok: { label: $scope.lblCommon.lblCOk } }, title: $scope.Labels.LegalSolutionsSuite });
                }
                else if ($scope.NonPanelDivInd && $scope.MatterData.SelectedAuditor == 0) {
                    bootbox.alert({ message: $scope.Labels.lblAudMsg, title: $scope.Labels.LegalSolutionsSuite });
                }
                else {
                    var params = { "nonPanelInd": $scope.NonPanelDivInd, "audID": $scope.MatterData.SelectedAuditor }; // to be changed by actual Auditor Value
                    commonLssService.setPopupParameters(params);
                    $scope.currentPanelId = id;
                    $scope.SaveMatter(false);
                    var relTOSubrogationInd = '';
                    if ($scope.MatterStatusInfo.relTOSubrogationInd === true) { relTOSubrogationInd = 'T'; }
                    else if ($scope.MatterStatusInfo.relTOSubrogationInd === false) { relTOSubrogationInd = 'F'; }
                    else { relTOSubrogationInd = ''; }

                    var MSAttorneyType = 0;
                    if ($scope.MatterStatusInfo.FirmId !== 0) {
                        MSAttorneyType = $scope.MatterStatusInfo.AttorneyType || 0
                    }

                    var MatterInfoLawFirmValues = {
                        "DateAssigned": new String($scope.MatterStatusInfo.DateAssigned),
                        "FirmStatusId": new Number($scope.MatterStatusInfo.FirmStatusId),
                        "OfficeId": new Number($scope.MatterStatusInfo.OfficeId),
                        "ContactId": new Number($scope.MatterStatusInfo.ContactId),
                        "LeadAttorneyId": new Number($scope.MatterStatusInfo.LeadAttorneyId),
                        "AttorneyType": new Number(MSAttorneyType),
                        "DateAcceptedDeclined": new String($scope.MatterStatusInfo.DateAcceptedDeclined),
                        "LawfirmCaseNumber": new String($scope.MatterStatusInfo.LawfirmCaseNumber), //JIRA # 4749 - Changed LawFirmCaseNumber from Int to  String
                        "UnauditedFees": new Number($scope.MatterStatusInfo.UnauditedFees),
                        "UnauditedExpenses": new Number($scope.MatterStatusInfo.UnauditedExpenses),
                        "FirmId": new Number($scope.MatterStatusInfo.FirmId),
                        "relTOSubrogationInd": new String(relTOSubrogationInd),
                        "VPApproverID": new Number($scope.MatterStatusInfo.VPApproverID),
                        "VPApprovalDate": $scope.MatterStatusInfo.VPApprovalDate
                    };
                    localStorageService.add("MatterInfoLawFirmValues", MatterInfoLawFirmValues);
                    //if (oMatOccDs.responseJSON.Mat[0].firm_status_id == "2") {
                    if (!RequiredFieldsMissing) {
                        if (localStorageService.get("_firmstatusid") == "2") {
                            bootbox.dialog({
                                message: $scope.Labels.AssignmentMatterAgain,
                                title: "Question",
                                buttons: {
                                    Yes: {
                                        label: $scope.Labels.lblMatYesSave,
                                        callback: function () {
                                            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                                            checkSliderURLUpdate(id);
                                            $scope.currentPanelId = id;
                                            $scope.currentPanelTitle = $scope.MenuLabels[id];
                                            $timeout(function () {
                                                $scope.navigateToContentTemplate();
                                            }, 200);
                                        }
                                    },
                                    No: {

                                    }
                                }
                            });

                        }
                        else {
                            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                            checkSliderURLUpdate(id);
                            $scope.currentPanelId = id;
                            $scope.currentPanelTitle = $scope.MenuLabels[id];
                            $timeout(function () {
                                $scope.navigateToContentTemplate();
                            }, 200);
                        }
                    }
                }
            }
        }
        else if (id == 'LitigationScan') {

            $scope.LitScanStateValue = $('#LitVenueState').data("kendoComboBox").text();
            $scope.LitScanCountyValue = $('#LitVenueCounty').data("kendoComboBox").text();
            $scope.LitScanCountyidValue = $('#LitVenueCounty').data("kendoComboBox").value();
            $scope.LitScanCountryValue = $('#LitVenueCountry').data("kendoComboBox").value();

            $scope.LitScanCountyidValue = $('#LitVenueCounty').data("kendoComboBox").value();
            var LitPopUpObj = {
                country: $scope.LitScanCountryValue,
                state: $scope.LitScanStateValue,
                stateId: $scope.MatterVenueInfo.StateProvDetails.SelectedItem,
                county: $scope.LitScanCountyValue,
                claim_number: $scope.MatterClaimInfo.ClaimNumber,
                case_number: $scope.litScanDocketNo,
                case_name: $scope.MatterData.MatterName
            }
            commonLssService.LetterPanelId = 'LitPopUp';
            commonLssService.setLetterFormatState({ obj: LitPopUpObj });



            if ($('#LitVenueCounty').data('kendoComboBox').value() == "")
                countylit = "0";
            else
                countylit = $('#LitVenueCounty').data('kendoComboBox').value();
            $.ajax({
                url: GetLitigationScanCountyAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    county_id: countylit
                },
                //  dataType: "json",
                async: false,
                cache: false,
                success: function (result) {
                    if (result !== null) {
                        //    options.success(result);
                        if (result.length == 0) {
                            $scope.litcount = '';
                            return false;
                        }

                        else {
                            $scope.litcount = result[0].county_name;
                        }
                    }
                    else
                        options.error(null);

                },
                error: function (result) {
                    options.error(result);

                }
            });
            //   }

            if ($scope.LitScanStateValue == "") {
                bootbox.alert({ message: "Please select state first.", title: $scope.Labels.LegalSolutionsSuite });
                $('#LitVenueState').data("kendoComboBox").input.focus();
                return;
            }
            else if ($scope.LitScanCountyValue == "") {
                bootbox.alert({ message: "Please select county first.", title: $scope.Labels.LegalSolutionsSuite });
                $('#LitVenueCounty').data("kendoComboBox").input.focus();
                //$('#LitVenueCounty').data("kendoComboBox").open();
                //$location.hash('countryPanel');
                //$anchorScroll();
                return;
            }
            else {
                var arrLitScanCaseType = claimGridDataFilter();

                $scope.LitScanCaseTypeValue = arrLitScanCaseType[0] != undefined && arrLitScanCaseType[0] != null ? arrLitScanCaseType[0] : '0';
                $scope.LitScanCaseTypeText = arrLitScanCaseType[1] != undefined && arrLitScanCaseType[1] != null ? arrLitScanCaseType[1] : '';
                $scope.litScanVenuePlaintiff = arrLitScanCaseType[2] != undefined && arrLitScanCaseType[2] != null > 0 ? arrLitScanCaseType[2] : '';
                $scope.lss_claim_number = $('#ClaimNumber').val();
                $scope.litScanDocketNo = $('#LitVenueDocketNumber').val();
                $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                checkSliderURLUpdate(id);
                $scope.currentPanelId = id;
                $scope.currentPanelTitle = $scope.MenuLabels[id];
                $scope.MatterId = _matterId;
            }
        }
        //else if (id == 'TimekeeperSummary') {

        //}
        else {
            if (id != "Return") {
                if (id == "SettlementStatus") {
                    if ($scope.ClaimantsInfo.length == 0) {
                        bootbox.alert({ message: $scope.Labels.Claimant_Warning + " " + _matterId, title: $scope.Labels.LegalSolutionsSuite });
                        return;
                    }
                }
                $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
            }
            checkSliderURLUpdate(id);
            $scope.currentPanelId = id;
            $scope.currentPanelTitle = $scope.MenuLabels[id];

            if ($('#MatterFirm').val() !== undefined)
                $scope.LawFirmName = $('#MatterFirm').val();
            if ($('#LFOfficeCtrl').data("kendoComboBox") !== null && $('#LFOfficeCtrl').data("kendoComboBox") != undefined)
                $scope.OfficeName = $('#LFOfficeCtrl').data("kendoComboBox").text();
            $scope.MatterId = _matterId;

            if ($scope.currentPanelId == "AddClaimant" && $scope.addClaimListView) {
                $scope.AddClaimant();
            }
        }
    }
    
    $scope.SaveMatterMsg = function () {
        bootbox.dialog({
            message: $scope.Labels.lblSaveMatterData,
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: $scope.Labels.lblMatYesSave,
                    callback: function () {
                        $scope.SaveMatter(true);
                    }
                },
                No: {
                    label: $scope.Labels.lblMatNoSave
                }
            }
        });
    }
    $scope.navigateToContentTemplate = function () {
        if ($scope.currentPanelId) {
            if ($scope.currentPanelId == "Return") {
                localStorageService.add("MReturn", "Return");
                window.location = returnFullUrl(localStorageService.get("ReturnPage"));
            }
            else {
                if ($scope.currentPanelId == "AssignMatter") {
                    if (!RequiredFieldsMissing) {
                        localStorageService.add("NotesType", $scope.currentPanelId);
                        localStorageService.add("NotesId", null);
                        return 'Views/Matter/MatterInformation/' + $scope.currentPanelId + '.htm?updated=' + $scope.updateTime;
                    }
                }
                else {
                    localStorageService.add("NotesType", $scope.currentPanelId);
                    localStorageService.add("NotesId", null);
                    return 'Views/Matter/MatterInformation/' + $scope.currentPanelId + '.htm?updated=' + $scope.updateTime;
                }
            }
        }
    }

    $scope.onContentTemplateLoaded = function () {
        if ($scope.currentPanelId == "AddClaimant") {
            $scope.AddClaimant();
        }
        else if ($scope.currentPanelId == "AttorneyRating") {
            $(".vwpanel").find(".vwpanel-close").on("click", function () {
                $scope.MatterStatusInfo.LeadAttorney = localStorageService.get("LeadAttorney");
            });
        } else if ($scope.currentPanelId == "Budget") {
            $scope.txtCompanyName = "";
            let contactInfo = "";
            $.ajax({
                url: getParentCompanyOptions,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $scope.txtCompanyName = result[0].PARENT_COMPANY_NAME;
                },
                error: function (result) {
                }
            });

            if ($scope.txtCompanyName == "Farm Bureau Mutual Insurance Company") {
                if (typeof $scope.MatterStatusInfo.LeadAttorney !== 'undefined' && $scope.MatterStatusInfo.LeadAttorney.length > 0)
                    contactInfo = $scope.MatterStatusInfo.LeadAttorney.split(',');
                else
                    localStorageService.remove('LawFirmContactForBudget');
            }
            else {
                if (typeof $scope.MatterStatusInfo.Contact !== 'undefined' && $scope.MatterStatusInfo.Contact.length > 0)
                    contactInfo = $scope.MatterStatusInfo.Contact.split(',');
                else
                    localStorageService.remove('LawFirmContactForBudget');
            }

            if (contactInfo.length > 0) {
                let contactEmailAddr = contactInfo[contactInfo.length - 1].trim().toLowerCase();
                if (validateEmail(contactEmailAddr)) {
                    localStorageService.add("LawFirmContactForBudget", contactEmailAddr);
                } else {
                    localStorageService.remove('LawFirmContactForBudget');
                }
            }
        }
    };

    function fnCloseMatterInfo() {
        if ($scope.currentPanelId === "Disposition") {
            var attorneyRatingRqdIndicator = localStorageService.get("AttorneyRatingRqdForDispo");
            if (attorneyRatingRqdIndicator === "Y") { //if Attorney Rating is required before closing Matter from Disposition screen.
                localStorageService.add("DispositionFlag", "Y");
                localStorageService.remove("AttorneyRatingRqdForDispo");
                localStorageService.add("AttorneyRtgLoadedForDispo", "Y");
                $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                var panelId = "AttorneyRating"; //Load Attorney Rating screen.
                //checkSliderURLUpdate(panelId);
                $scope.currentPanelId = panelId;
                $scope.currentPanelTitle = $scope.MenuLabels[panelId];
                $timeout(function () {
                    $scope.navigateToContentTemplate();
                }, 200);
            }
            else {
                var currentPageTemplate = $route.current.templateUrl;
                $templateCache.remove(currentPageTemplate);
                $route.reload();
            }
        }
        else if ($scope.currentPanelId === "AddClaimant") {
            var currentPageTemplate = $route.current.templateUrl;
            $templateCache.remove(currentPageTemplate);
            location.reload();
        }
        else if (_popupIndicator == "ATTRating" && $scope.currentPanelId === "AttorneyRating") {
            var url = "/Matter/Matter/MatterInfo/" + localStorageService.get("_matterId").toString() + "," + localStorageService.get("_firmId").toString() + ",NOPOPUP," + $scope.Matclosed.toString();
            window.location.href = returnFullUrl(url);
        }
        else { //for all other slide panel close
            var currentPageTemplate = $route.current.templateUrl;
            $templateCache.remove(currentPageTemplate);
            $route.reload();
        }
    }

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        if ($scope.currentPanelId == "ClaimSplit" || $scope.currentPanelId == "CaseAssesment" || $scope.currentPanelId == "Staffing" || $scope.currentPanelId == "BudgetByCompany" || $scope.currentPanelId == "Budget" || $scope.currentPanelId == "Disposition" || $scope.currentPanelId == "AttorneyRating") {
            if (localStorageService.get('saveflag') == "Y")
                fnCloseMatterInfo();
            else if ($scope.currentPanelId == "ClaimSplit") {
                localStorageService.add('saveflag', 'N');
                var currentPageTemplate = $route.current.templateUrl;
                $templateCache.remove(currentPageTemplate);
                $route.reload();
            }

            else {
                $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
                localStorageService.add('saveflag', 'N')
            }
        }
        else {
            if ($scope.currentPanelId == "AddClaimant") {
                $scope.showAddClaimantButtons = false;
            }
            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
            $(".vwpanel").find("#vwpanelheaderdiv #vwpaneltitle").text("");
            $("#policyListView").find("#divShieldPanel").hide();
            $("#claimListView").find("#divShieldPanel").hide();
            $("#claimantsPanel").find("#divShieldPanel").hide();
        }

    });

    $scope.Closeclaimentpopup = function () {
        $scope.showAddClaimantButtons = false;
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        $(".vwpanel").find("#vwpanelheaderdiv #vwpaneltitle").text("");
    }


    $scope.AddClaimant = function () {
        //setTimeout(function () {
        $scope.showAddClaimantButtons = true;
        if ($scope.expandedRow != null) {
            $scope.claimGrid.collapseRow($scope.expandedRow);
        }
        $scope.addClaimListView = $("#addClaimantListView").data("kendoListView");
        if ($scope.addClaimListView && $scope.ClaimInterfaceExists == 'N') {
            $scope.addClaimListView.bind("edit", $scope.AddingClaimant);
            $scope.addClaimListView.add();
            $scope.addClaimListView.bind("cancel", $scope.CancelAddingClaimant);
            $(".vwpanel").find(".vwpanel-close").on("click", function () {
                $scope.showAddClaimantButtons = false;
                if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
                $scope.addClaimListView.unbind("cancel");
            });

            //Max Date Set
            var today = new Date()
            var dd = today.getDate();
            var mm = today.getMonth();
            var yyyy = today.getFullYear();

            $(".vwpanel").find("#SuitFiled").data("kendoDatePicker").max(new Date(yyyy, mm, dd));
            $(".vwpanel").find("#ProcessServed").data("kendoDatePicker").max(new Date(yyyy, mm, dd));
            $(".vwpanel").find("#AnswerFiled").data("kendoDatePicker").max(new Date(yyyy, mm, dd));
            //
            $(".vwpanel").find("#vwpanelheaderdiv #vwpaneltitle").text($scope.Labels.lblAddClaimantTtl);
            GetToolTip();
        }
        else {
            var preventAction = false;
            $scope.addExistingClaimantsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Claimants Grid Export', 'addExistingClaimantsGrid'));
            $scope.addExistingClaimantsSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    parameterMap: function (options, operation) {
                        if (operation !== "read" && options.models) {
                            return { models: kendo.stringify(options.models) };
                        }
                    },
                    read: function (options) {
                        options.success($scope.getClaimantsForAdd);
                    }
                },
                schema: {
                    model: {
                        id: "claimant_id",
                        fields: {
                        }
                    }
                },
                pageSize: $scope.addExistingClaimantsGridOptions.pageable.pageSize,

                requestStart: function (e) { //prevent grid navigation

                    if (preventAction) {
                        e.preventDefault();
                    }
                }

            });
            $scope.addExistingClaimantsGridOptions.dataSource = $scope.addExistingClaimantsSource;
            //$scope.addExistingClaimantsGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
            $scope.addExistingClaimantsGridOptions.dataBound = datalength;
            $scope.addExistingClaimantsGridOptions.autobind = true;
            $scope.addExistingClaimantsGridOptions.editable = {
                mode: "inline",
                confirmation: false
            };

            $scope.addExistingClaimantsGridOptions.columns = [
                { template: '<input type="checkbox" id="chkClaim_#:claimant_id#" class="checkbox chkClaim"></input>', width: 30 },
                { field: "claimant_name", title: $scope.Labels.lblClaimantsGrd },
                { field: "occurrence_desc", title: $scope.Labels.lblOccDescGrd },
                { field: "cust_reference_no", title: $scope.Labels.lblClmNbrGrd },
                { field: "date_of_loss", title: $scope.Labels.lblDOLGrd },
                { field: "claim_handler", title: $scope.Labels.lblClmHandlerGrd }
            ];


            function datalength(kendoEvent) {
                commonLssService.CheckGrid('LSS Claimants Grid Export', 'addExistingClaimantsGrid');
                preventAction = false;

                $(".chkClaim").on('change', function (e) {
                    let grid = $("#addExistingClaimantsGrid").data("kendoGrid");
                    let data = grid.dataSource.data();
                    let count = 0;
                    angular.forEach(data, function (val, key) {
                        if ($("#chkClaim_" + val.claimant_id).is(":checked"))
                            count++;
                    });
                    if (count > 0)
                        $("#btnAddExistingClmnt").prop("disabled", false).css('opacity', '1');
                    else
                        $("#btnAddExistingClmnt").prop("disabled", true).css('opacity', '.5');
                });
                $(".chkClaim").trigger('change');
            }



            $scope.AddExistingClaimants = function () {
                var claimantsVal = "";
                var grid = $("#addExistingClaimantsGrid").data("kendoGrid");
                var data = grid.dataSource.data();
                angular.forEach(data, function (val, key) {
                    if ($("#chkClaim_" + val.claimant_id).is(":checked"))
                        claimantsVal = claimantsVal + val.claimant_id + "~";
                });

                var claimsGrid = $("#claimGrid").data("kendoGrid");
                var claimsGridData = claimsGrid.dataSource.data();

                $.ajax({
                    url: addExistingClaimantsAPI,
                    async: false,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        matterId: $scope.MatterData.MatterId,
                        ClaimantIds: claimantsVal.slice(0, -1),
                        bSetPrimary: claimsGridData.length > 0 ? false : true,
                        lEmpId: localStorageService.get("userProfileData").EmployeeId,
                        divId: $scope.MatterData.DivisionId,
                        UserEmail: localStorageService.get("userProfileData").UserEmail ? localStorageService.get("userProfileData").UserEmail : ""
                    },
                    dataType: "json"
                });
                $(".vwpanel").find(".vwpanel-close").trigger("click");
                $scope.RefreshClaimantsGrid();
            }

            $(".vwpanel").find(".vwpanel-close").on("click", function () {
                $scope.showAddClaimantButtons = false;
                if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            });
            $(".vwpanel").find("#vwpanelheaderdiv #vwpaneltitle").text($scope.Labels.lblAddClaimantTtl);
            GetToolTip();

        }

    }

    $scope.CancelAddingClaimant = function (event) {
        $scope.showAddClaimantButtons = false;
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    }

    $scope.AddingClaimant = function (event) {
        $('html,body').scrollTop(0);
        this.element.find('#ClaimantName')[0].focus();
        this.element.find('.k-update-button')[0].title = $scope.CommonLabels.Save;
        this.element.find('.k-cancel-button')[0].title = $scope.CommonLabels.Cancel;

        this.element.find('.k-update-button').unbind();
        this.element.find('.k-update-button').bind('click', function (event) {
            if (!$scope.SharePctCheckOnClaimantAdd()) {
                event.preventDefault();
                event.stopPropagation();
            } else {
                localStorageService.add('saveflag', 'Y');

            }
        });

        var addClaimantSourceSpecialities = new kendo.data.DataSource({
            autoBind: false,
            data: $scope.AddClaimantSupportData.CaseTypes
        });

        var addClaimantSourceSymbol = new kendo.data.DataSource({
            autoBind: false,
            data: $scope.AddClaimantSupportData.Symbols
        });

        var addClaimantSourceIssueDispute = new kendo.data.DataSource({
            autoBind: false,
            data: $scope.AddClaimantSupportData.IssueDisputes
        });

        var specialitiesCtrl = this.element.find("#Specialities").data("kendoComboBox");
        if ((specialitiesCtrl !== undefined) && (specialitiesCtrl !== null)) {
            specialitiesCtrl.setDataSource(addClaimantSourceSpecialities);
            specialitiesCtrl.bind('select', function (ev) {
                $scope.newClaimantsDataSource.data().SpecialitiesSelectedItem = this.dataItem(ev.item.index()).Id;
                if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            });
        }

        var symbolCtrl = this.element.find("#Symbol").data("kendoComboBox");
        if ((symbolCtrl !== undefined) && (symbolCtrl !== null)) {
            symbolCtrl.setDataSource(addClaimantSourceSymbol);
            symbolCtrl.bind('select', function (ev) {
                $scope.newClaimantsDataSource.data().SymbolSelectedItem = this.dataItem(ev.item.index()).Code;
                if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            });
        }

        var issueDisputeCtrl = this.element.find("#IssueDispute").data("kendoComboBox");
        if ((issueDisputeCtrl !== undefined) && (issueDisputeCtrl !== null)) {
            issueDisputeCtrl.setDataSource(addClaimantSourceIssueDispute);
            issueDisputeCtrl.bind('select', function (ev) {
                $scope.newClaimantsDataSource.data().IssueDisputeSelectedItem = this.dataItem(ev.item.index()).Id;
                if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            });
        }

        $scope.addClaimantSourceCoverage = new kendo.data.DataSource({
            data: [{
                CoverageID: 0,
                ClaimantCol: { Id: 0, Name: "" },
                AccidentType: { Id: 0, Description: "" },
                Severity: { Code: "", Description: "" },
                NatureOfInjury: { Code: "", Description: "" },
                SplitPercentage: 0,
                ClaimantId: 0
            }],
            autoSync: true,
            schema: {
                model: {
                    id: "ClaimantCol",
                    fields: {
                        ClaimantCol: { defaultValue: { Id: 0, Name: "" } },
                        AccidentType: { defaultValue: { Id: 0, Description: "" } },
                        Severity: { defaultValue: { Code: "", Description: "" } },
                        NatureOfInjury: { defaultValue: { Code: "", Description: "" } },
                        SplitPercentage: { defaultValue: 0, },
                        Policy: { editable: false }
                    }
                }
            }
        });

        this.element.find("#coverageGrid").kendoGrid({
            dataSource: $scope.addClaimantSourceCoverage,
            columns: [

                {
                    template: '<input type="checkbox" id="cvchk_New" class="checkbox"></input>', hidden: ($scope.CarrierCustomerInd && $scope.ReserveSplitChk), width: "3%"
                },
                {
                    title: $scope.Labels.MATN_COL, template: kendo.template($("#clmTemplate").html()), attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_AccidentType, template: kendo.template($("#accTemplate").html()), hidden: $scope.AccTypeCnt, attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_Severity, template: kendo.template($("#sevTemplate").html()), attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_NatureOfInjury, template: kendo.template($("#ntrTemplate").html()), attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_ReserveType, field: "", hidden: !$scope.CarrierCustomerInd, attributes: { "class": "hasTooltip" }
                },
                {
                    title: $scope.Labels.MATN_Unit, field: "", hidden: !$scope.CarrierCustomerInd, attributes: {
                        "class": "hasTooltip"
                    }
                },
                {
                    title: $scope.Labels.MATN_LossType, field: "", hidden: !$scope.CarrierCustomerInd, attributes: {
                        "class": "hasTooltip"
                    }
                },
                {
                    title: $scope.Labels.MATN_ReserveSubType, field: "", hidden: true, attributes: {
                        "class": "hasTooltip"
                    }
                },
                {
                    title: $scope.Labels.MATN_Policy, field: "Policy", hidden: !($scope.CarrierCustomerInd && $scope.ReserveSplitChk), attributes: {
                        "class": "hasTooltip"
                    }
                },
                {
                    title: $scope.Labels.MATN_SplitPercent, field: "SplitPercentage", template: kendo.template($("#splitTemplate").html()),
                    hidden: !($scope.CarrierCustomerInd && $scope.ReserveSplitChk),
                },
            ],
            editable: true,
            dataBinding: function (e) {
                if (e.action == "sync") {
                    e.preventDefault();
                }
            },
            dataBound: function (e) {
                var data = this.dataSource.view();
                $.each(data, function (i, item) {

                    $scope.claimantColSelectedItem = this.ClaimantCol.Id;
                    $("#clm_" + this.CoverageID + "_" + this.ClaimantId).kendoDropDownList({
                        dataSource: $scope.dataSourceClm,
                        dataTextField: "Name",
                        dataValueField: "Id",
                        dataBound: function () {
                            this.select(function (dataItem) {
                                return dataItem.Id === $scope.claimantColSelectedItem;
                            });
                        },
                        select: function (ev) {
                            item.ClaimantCol.Id = this.dataItem(ev.item.index()).Id;
                        },
                        change: function (e) {

                            GetToolTip();
                        }
                    });

                    $scope.accidentSelectedItem = this.AccidentType.Id;
                    $("#acc_" + this.CoverageID + "_" + this.ClaimantId).kendoDropDownList({
                        dataSource: $scope.dataSourceAcc,
                        dataTextField: "Description",
                        dataValueField: "Id",
                        dataBound: function () {
                            this.select(function (dataItem) {
                                return dataItem.Id === $scope.accidentSelectedItem;
                            });
                        },
                        select: function (ev) {
                            item.AccidentType.Id = this.dataItem(ev.item.index()).Id;
                        },
                        change: function (e) {

                            GetToolTip();
                        }
                    });

                    $scope.severitySelectedItem = this.Severity.Code;
                    $("#sev_" + this.CoverageID + "_" + this.ClaimantId).kendoDropDownList({
                        dataSource: $scope.dataSourceSev,
                        dataTextField: "Description",
                        dataValueField: "Code",
                        dataBound: function () {
                            this.select(function (dataItem) {
                                return dataItem.Code === $scope.severitySelectedItem;
                            });
                        },
                        select: function (ev) {
                            item.Severity.Code = this.dataItem(ev.item.index()).Code;
                        },
                        change: function (e) {

                            GetToolTip();
                        }
                    });

                    $scope.natureSelectedItem = this.NatureOfInjury.Code;
                    $("#ntr_" + this.CoverageID + "_" + this.ClaimantId).kendoDropDownList({
                        dataSource: $scope.dataSourceNtr,
                        dataTextField: "Description",
                        dataValueField: "Code",
                        dataBound: function () {
                            this.select(function (dataItem) {
                                return dataItem.Code === $scope.natureSelectedItem;
                            });
                        },
                        select: function (ev) {
                            item.NatureOfInjury.Code = this.dataItem(ev.item.index()).Code;
                        },
                        change: function (e) {

                            GetToolTip();
                        }
                    });
                    // Set Split Percentage format
                    $("#split_" + this.CoverageID).kendoNumericTextBox({
                        format: "{0:N2}",
                        decimals: 2,
                        min: 0,
                        step: 1,
                    });
                    // Set Split Percentage value
                    $("#split_" + this.CoverageID).val(parseFloat(this.SplitPercentage).toFixed(2));
                    $("#split_" + this.CoverageID).on("change", function (event) {
                        $('#coverageGrid').data("kendoGrid").dataSource.data()[0].SplitPercentage = event.target.value;
                    });
                });

            }
        }).data("kendoGrid");


        this.element.find('#EnReserveSpilt').bind('click', this.element.find('#coverageGrid'), function (event) {
            var cvgGrid = event.data.data("kendoGrid");
            if (this.checked) {
                cvgGrid.hideColumn(0);
                cvgGrid.showColumn("Policy");
                cvgGrid.showColumn("SplitPercentage");

            }
            else {
                cvgGrid.showColumn(0);
                cvgGrid.hideColumn("Policy");
                cvgGrid.hideColumn("SplitPercentage");
            }

        });

        this.element.find("#coverageGrid tr").css('height', '30px');


        restrictDatePickerEdit();
    }

    $scope.ReopenMatter = function () {
        $.ajax({
            url: reopenClosedMatterAPI,
            data: {
                envid: localStorageService.get("userProfileData").EnvId,
                matterId: _matterId,
                employeeId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json", autoBind: false,
            async: true,
            success: function (result) {
                var currentPageTemplate = $route.current.templateUrl;
                $templateCache.remove(currentPageTemplate);
                $route.reload();
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    //Matter Select processing Option.
    $scope.SaveSelectProcessingOption = function () {
        var planning = "N",
            staffing = "N",
            budgeting = "N";
        var t = $scope.MatterData.ManagedMatterOptions;
        if ($("#rd_ManagedMatter").is(":checked")) {
            if ($("#chk_planning").is(":checked")) {
                planning = "Y";
                $scope.MatterData.ManagedMatterOptions = 'L';
            }
            if ($("#chk_staffing").is(":checked")) {
                staffing = "Y";
                if ($("#chk_planning").is(":checked"))
                    $scope.MatterData.ManagedMatterOptions = 'L-S';
                else
                    $scope.MatterData.ManagedMatterOptions = 'S';
            }
            if ($("#chk_budgeting").is(":checked")) {
                budgeting = "Y";
                if ($("#chk_planning").is(":checked")) {
                    if ($("#chk_staffing").is(":checked"))
                        $scope.MatterData.ManagedMatterOptions = 'L-S-B';
                    else
                        $scope.MatterData.ManagedMatterOptions = 'L-B';
                }
                else {
                    if ($("#chk_staffing").is(":checked"))
                        $scope.MatterData.ManagedMatterOptions = 'S-B';
                    else
                        $scope.MatterData.ManagedMatterOptions = 'B';
                }
            }

        }
        else {
            $scope.MatterData.ManagedMatterOptions = null;
        }
        $.ajax({
            url: UpdateMatterProcessingOptionsAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                matterId: _matterId,
                Planning: planning,
                Staffing: staffing,
                Budgeting: budgeting,
            },
            dataType: "json",
            async: true,
            success: function (result) {
                if (planning == "Y" || staffing == "Y" || budgeting == "Y") {
                    $("#btn_options").text("M");
                } else {

                    $("#btn_options").text("E");
                    $('#chk_planning').attr('checked', false);
                    $('#chk_staffing').attr('checked', false);
                    $('#chk_budgeting').attr('checked', false);
                }
                $scope.PlanningDB = $("#chk_planning").is(":checked");
                $scope.StaffingDB = $("#chk_staffing").is(":checked");
                $scope.BudgetingDB = $("#chk_budgeting").is(":checked");

                //to check if budget is select in managed 
                if ((budgeting == "Y" && $scope.Option == 'ManagedMatter')) {
                    localStorageService.add("BudgetBycompanyMessage", true);
                }
                else {
                    localStorageService.add("BudgetBycompanyMessage", false);
                }

            },

            error: function (result) {
                alert(result.responseText);
            }
        });

    }

    $scope.selectprocessingoption_managedmatter = function () {
        $scope.CheckManaged();
        $scope.show_Message = false;
        if (($("#chk_planning:checked").length == 0) && ($("#chk_staffing:checked").length == 0) && ($("#chk_budgeting:checked").length == 0)) {
            $scope.Option = 'Ebilling';
            $("#ManagedMatter").hide();
            localStorageService.add("MatterType", $scope.Option);
        }
    };

    $scope.CheckManaged = function () {
        var managed = $('#rd_ManagedMatter').prop('checked');
        if (typeof managed == 'undefined' && $scope.Option == "ManagedMatter") {
            managed = true;
        }
        var litigationPlan = $('#chk_planning').prop('checked');
        if (typeof litigationPlan == 'undefined' && $scope.PlanningDB == true) {
            litigationPlan = true;
        }
        var staffing = $('#chk_staffing').prop('checked');
        if (typeof staffing == 'undefined' && $scope.StaffingDB == true) {
            staffing = true;
        }
        var budgetting = $('#chk_budgeting').prop('checked');
        if (typeof budgetting == 'undefined' && $scope.BudgetingDB == true) {
            budgetting = true;
        }
        if (managed) {
            if (!staffing) {
                $scope.hideLeadAttorneyBtn = false;
            } else {
                $scope.hideLeadAttorneyBtn = true;
            }
        } else {
            $scope.hideLeadAttorneyBtn = false;
        }
    };

    $scope.SelectManaged = function () {
        $scope.CheckManaged();
        $scope.show_Message = false;
        $("#ManagedMatter").show();
        $scope.Option = 'ManagedMatter';
        localStorageService.add("MatterType", $scope.Option);
        $('#rd_Ebilling').attr('checked', false);

    };

    $scope.SelectEbilling = function () {
        $scope.CheckManaged();
        $scope.show_Message = false;
        $scope.Option = 'Ebilling';
        localStorageService.add("MatterType", $scope.Option);
        $('#rd_ManagedMatter').attr('checked', false);
    };

    $scope.CheckBillingDetailsIsSaveorNot = function () {
        var Result = 0;
        var Data = angular.copy($scope.MatterData);
        if (Data.ManagedMatterOptions === null) {
            if (!($('#rd_Ebilling').is(":checked")))
                Result = 1;
        }
        else {
            if ($('#rd_ManagedMatter').is(":checked")) {
                var Arr = Data.ManagedMatterOptions.split('-');
                if (Arr.length == 3 && Arr[2] != " ") {
                    if ($('#chk_planning').is(":checked") && $('#chk_staffing').is(":checked") && $('#chk_budgeting').is(":checked")) {
                        Result = 0;
                    }
                    else {
                        Result = 1;
                    }

                }
                else if ((Arr.length == 2) || (Arr.length == 3 && Arr[2] === " ")) {
                    if ((Arr[0] === "L") && $('#chk_planning').is(":checked") && (Arr[1] === "S") && $('#chk_staffing').is(":checked") && (!($('#chk_budgeting').is(":checked")))) {
                        Result = 0;
                    }
                    else if ((Arr[0] === "S") && $('#chk_staffing').is(":checked") && (Arr[1] === "B") && $('#chk_budgeting').is(":checked") && (!($('#chk_planning').is(":checked")))) {
                        Result = 0;
                    }
                    else if ((Arr[0] === "L") && $('#chk_planning').is(":checked") && (Arr[1] === "B") && $('#chk_budgeting').is(":checked") && (($('#chk_planning').is(":checked")))) {
                        Result = 0;
                    }
                    else {
                        Result = 1;
                    }

                }
                else if ((Arr.length == 1) || (Arr.length == 2 && Arr[1] === " ")) {
                    if (((Arr[0] === "L") && $('#chk_planning').is(":checked") && (!($('#chk_staffing').is(":checked"))) && (!($('#chk_budgeting').is(":checked")))) || ((Arr[0] === "S") && $('#chk_staffing').is(":checked") && (!($('#chk_budgeting').is(":checked"))) && (!($('#chk_planning').is(":checked")))) || ((Arr[0] === "B") && $('#chk_budgeting').is(":checked") && (!($('#chk_planning').is(":checked"))) && (!($('#chk_staffing').is(":checked"))))) {
                        Result = 0;
                    }
                    else
                        Result = 1;

                }
                else if (Arr.length == 0) {
                    if ((!$('#chk_planning').is(":checked")) && (!$('#chk_staffing').is(":checked")) && (!$('#chk_budgeting').is(":checked")))
                        Result = 0;
                    else
                        Result = 1;
                }
            }
            else {

                Result = 1;
            }
        }
        return Result;
    }
    $scope.CancelSelectProcessingOption = function () {
        bootbox.dialog({
            message: "Are you sure you want cancel?",
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: $scope.Labels.lblMatYesSave,
                    callback: function () {
                        var data = angular.copy($scope.MatterData);

                        if (data.ManagedMatterOptions === null) {
                            $scope.show_Message = false;
                            $scope.Option = 'Ebilling';
                            localStorageService.add("MatterType", $scope.Option);
                            $('#rd_ManagedMatter').attr('checked', false);
                            $('#rd_Ebilling').prop('checked', true);
                            $('#ManagedMatter').hide();
                            $('#rd_Ebilling').trigger("click");
                        }
                        else {
                            $scope.show_Message = false;
                            $("#ManagedMatter").show();
                            $scope.Option = 'ManagedMatter';
                            localStorageService.add("MatterType", $scope.Option);
                            $('#rd_Ebilling').attr('checked', false);
                            $('#rd_ManagedMatter').prop('checked', true);
                            $('#rd_ManagedMatter').trigger("click");

                            var arr = data.ManagedMatterOptions.split('-');
                            if (arr[0] != ' ') {
                                $('#chk_planning').attr('checked', true)
                            }
                            else {
                                $('#chk_planning').attr('checked', false)
                            }
                            if (arr[1] != ' ') {
                                $('#chk_staffing').attr('checked', true)
                            }
                            else {
                                $('#chk_staffing').attr('checked', false)
                            }
                            if (arr[2] != ' ') {
                                $('#chk_budgeting').attr('checked', true)
                            }
                            else {
                                $('#chk_budgeting').attr('checked', false)
                            }
                        }

                        if ($scope.BudgetingDB == true || $scope.PlanningDB == true || $scope.StaffingDB == true) {
                            $scope.Option = 'ManagedMatter';
                            $("#btn_options").text("M");
                        } else {
                            $scope.Option = 'Ebilling';
                            $("#btn_options").text("E");
                        }
                    }
                },
                No:
                {
                    label: $scope.Labels.lblMatNoSave,
                    callback: function () { }
                }
            }
        });
    }

    $scope.newClaimantsDataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                options.success([]);
            }, autoBind: false,
            create: function (e) {
                var SpecialitiesSelectedItem = (typeof $scope.newClaimantsDataSource.data().SpecialitiesSelectedItem !== 'undefined')
                    ? $scope.newClaimantsDataSource.data().SpecialitiesSelectedItem
                    : 0;
                var SymbolSelectedItem = (typeof $scope.newClaimantsDataSource.data().SymbolSelectedItem !== 'undefined')
                    ? $scope.newClaimantsDataSource.data().SymbolSelectedItem
                    : "";
                var IssueDisputeSelectedItem = (typeof $scope.newClaimantsDataSource.data().IssueDisputeSelectedItem !== 'undefined')
                    ? $scope.newClaimantsDataSource.data().IssueDisputeSelectedItem
                    : 0;

                e.data.models[0].OpposingCounsel = $scope.newClaimantsDataSource.data().OpposingCounsel;
                e.data.models[0].OpposingCounselId = $scope.newClaimantsDataSource.data().OpposingCounselId;
                e.data.models[0].OpposingLawFirm = $scope.newClaimantsDataSource.data().OpposingLawFirm;
                var splitPercentageval;
                if (e.data.models[0].ReserveSpiltInd) {
                    splitPercentageval = $scope.addClaimantSourceCoverage.data()[0].SplitPercentage;
                }
                else {
                    splitPercentageval = 0;
                }


                $.ajax({
                    url: addMatterClaimantAPI,
                    async: false,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        occuranceId: _matOccId,
                        empId: localStorageService.get("userProfileData").EmployeeId,
                        matterId: _matterId,
                        matterClaimantInfo: JSON.stringify(e.data.models[0]),
                        coverageCodeId: $scope.addClaimantSourceCoverage.data()[0].ClaimantCol.Id,
                        severityCode: $scope.addClaimantSourceCoverage.data()[0].Severity.Code,
                        natureOfInjuryCode: $scope.addClaimantSourceCoverage.data()[0].NatureOfInjury.Code,
                        accidentType: $scope.addClaimantSourceCoverage.data()[0].AccidentType.Id,
                        SpecialitiesSelectedItem: SpecialitiesSelectedItem,
                        SymbolSelectedItem: SymbolSelectedItem,
                        IssueDisputeSelectedItem: IssueDisputeSelectedItem,
                        SplitPercentage: splitPercentageval
                    },
                    dataType: "json", autoBind: false
                });

                $(".vwpanel").find(".vwpanel-close").trigger("click");
                $scope.RefreshClaimantsGrid();
            }
        },
        batch: true,
        schema: {
            model: {
                id: "ClaimantId",
                fields: {
                    ClaimantId: { type: "number" },
                    Claimant: { type: "string" },
                    ClaimantRef: { type: "string" },
                    Status: { type: "string" },
                    OpposingLawFirm: { type: "string" },
                    PrimaryClaimant: { type: "boolean" },
                    PrimaryClaimantInd: { type: "string" },
                    LowImpact: { type: "boolean" },
                    OpposingCounselId: { type: "number" },
                    OpposingCounsel: { type: "string" },
                    FileNos: { type: "string" },
                    LegalOpinion: { type: "boolean" },
                    ProvidedBy: { type: "string" },
                    TotalSpecials: { type: "number" },
                    TotalWageLoss: { type: "number" },
                    Description: { type: "string" },
                    SuitFiled: { type: "string" },
                    ProcessServed: { type: "string" },
                    AnswerDue: { type: "string" },
                    AnswerFiled: { type: "string" },
                    SpecialityName: { type: "string" }
                }
            }
        }
    });

    // Check for Matter Share Percent and Split percentage validations.
    $scope.SharePctCheckOnClaimantAdd = function () {

        var MatterSharePct = $('#Share').val();
        var errorOccurred = false;
        var errorMsg = '';
        
        var ReserveSplit = $scope.newClaimantsDataSource.data()[0].ReserveSpiltInd;
        var SplitPct = $scope.addClaimantSourceCoverage.data()[0].SplitPercentage;
        if (parseFloat(SplitPct).toFixed(2) == 0.00 && ReserveSplit) {
            errorOccurred = true;
            errorMsg = $scope.Labels.SplitPercentZeroMsg;
        }
        else if (SplitPct > MatterSharePct && ReserveSplit) {
            errorOccurred = true;
            errorMsg = $scope.Labels.SplitGrSharePctMsg;
        }
        else if (SplitPct < MatterSharePct && ReserveSplit) {
            errorOccurred = true;
            errorMsg = $scope.Labels.SharePctGrSplitMsg;
        }
        else {
            errorOccurred = false;
        }
        if (errorMsg !== "") {
            showLssMessage($scope.Labels.LegalSolutionsSuite, errorMsg);
            return false
        }
        else {
            return true;
        }
    }

    $scope.LawFirmList = function (company, AssignStatus, boundId, boundFirm) {
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/MatterLawFirmList.html?POPUP=true";
        commonLssService.showInModalWindow($("#dlgMatterFirms"), $scope.dlgMatterFirms, $scope.Labels.MatterFirmList, _url, $(window).width() - 500 + "px", $(window).height() - 250 + "px", null, null);
    }

    $scope.SearchLawFirm = function (company, AssignStatus, boundId, boundFirm) {
        if ($scope.MatterStatusInfo.FirmStatusId == 2) {
            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MatterFirmStatus2Msg);
            return;
        }
        else if ($scope.MatterStatusInfo.FirmStatusId == 3) {
            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MatterFirmStatus3Msg);
            return;
        }
        else if ($scope.MatterStatusInfo.FirmStatusId == 1) {

            $.ajax({
                url: MatterSummaryAPI,
                data: {
                    env_id: localStorageService.get("userProfileData").EnvId,
                    employeeId: localStorageService.get("userProfileData").EmployeeId,
                    matterid: localStorageService.get("_matterId")
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $scope.InvCount = result.length;
                }
            });

            if ($scope.InvCount > 0) {
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MatterFirmStatusInvMsg);
                return;
            }
        }
        $scope.preFirmId = $scope.MatterStatusInfo.FirmId;
        $scope.AssignStatus = AssignStatus;
        $scope.boundId = boundId;
        $scope.boundFirm = boundFirm;
        var ParentScreenData = { Source: "MatterInfo", CompanyName: $scope.MatterStatusInfo.Firm };
        localStorageService.add("ParentScreenData", ParentScreenData);
        var _url = returnAppUrl(true) + "/Views/Tools/LawFirmLookup/LawFirmLookup.html?POPUP=true";
        var params = { "popupIndicator": "POPUP" };
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#dlgLawFirm"), $scope.dlgLawFirm, $scope.Labels.LawFirmLookUp, _url, $(window).width() - 130 + "px", $(window).height() - 50 + "px", null, $scope.onLawFirmclose);
    }

    $scope.onLawFirmclose = function () {
        var lawfirmObj = localStorageService.get("AssignedLawFirmData");
        localStorageService.add("ParentScreenData", null);
        if (lawfirmObj !== null) {
            var mappedId = $parse($scope.boundId);
            var mappedFirm = $parse($scope.boundFirm);
            $scope.FirmSelected = true;

            if ($scope.MatterStatusInfo.FirmId == 0) {
                $scope.MatterStatusInfo.FirmStatusId = 1;
                $scope.MatterStatusInfo.ActitionCd = 'I';
            }
            else if ($scope.MatterStatusInfo.FirmStatusId == 4 && $scope.MatterStatusInfo.FirmId !== 0) {
                $scope.MatterStatusInfo.ActitionCd = 'I';
                $scope.MatterStatusInfo.DateAcceptedDeclined = "";
                $scope.MatterStatusInfo.FirmStatusId = 1;
            }
            else
                $scope.MatterStatusInfo.ActitionCd = 'U';

            if ($scope.boundId !== '') {
                $scope.previousFirmId = $scope.preFirmId;
                mappedId.assign($scope, lawfirmObj.CompanyId);
                $scope.SelectedFirm(lawfirmObj);
            }

            if ($scope.boundFirm !== '')
                mappedFirm.assign($scope, lawfirmObj.CompanyName);

            if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            $('#LFOfficeCtrl').data("kendoComboBox").setDataSource($scope.sourceLFOffice);
            var lfOfficeCtrl = $('#LFOfficeCtrl').data("kendoComboBox");
            if ((lfOfficeCtrl !== undefined) && (lfOfficeCtrl !== null)) {
                lfOfficeCtrl.select(function (dataItem) {
                    return dataItem.OfficeId === $scope.LFOfficeSelectedItem;
                });
                lfOfficeCtrl.bind('select', $scope.LFOfficeComboBoxOnSelect);
            }
        }

    }

    $scope.SelectedFirm = function (lawfirmObj) {
        $.ajax({
            url: GetMatterProcessingOptionsLawFirmConfigAPI,
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                FirmId: lawfirmObj.CompanyId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                if (result != null && result.length > 0) {
                    $scope.Option = "ManagedMatter";
                    $scope.Planning = (result[0].PlanInd == "Y") ? true : false;
                    localStorageService.add("ICARequired", $scope.Planning);
                    $scope.PlanningDB = (result[0].PlanInd == "Y") ? true : false;
                    $scope.Staffing = (result[0].StaffInd == "Y") ? true : false;
                    $scope.StaffingDB = (result[0].StaffInd == "Y") ? true : false;
                    $scope.Budgeting = (result[0].BudgetInd == "Y") ? true : false;
                    $scope.BudgetingDB = (result[0].BudgetInd == "Y") ? true : false;
                    if ($scope.Staffing && localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
                        $scope.displayAttrIcon = false;
                    }
                    if ($scope.Planning == "N" && $scope.Staffing == "N" && $scope.Budgeting == "N") {
                        $scope.Option = 'Ebilling';
                        $("#btn_options").text("E");
                    }
                    else {
                        $("#ManagedMatter").show();
                        $("#btn_options").text("M");
                    }

                    if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                    $scope.selectprocessingoption_managedmatter();
                }
            }
        });

        $.ajax({
            url: getLawFirmOfficesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                firmId: lawfirmObj.CompanyId,
                empId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.sourceLFOffice = new kendo.data.DataSource({
                    data: result
                });
                $scope.sourceLFOffice.read();
                $scope.LFOfficeSelectedItem = lawfirmObj.OfficeId;
                $scope.MatterStatusInfo.OfficeId = lawfirmObj.OfficeId;
                // Add new VP Parameters
                $scope.MatterStatusInfo.VPApproverID = lawfirmObj.VPApproverID;
                $scope.MatterStatusInfo.VPApprovalDate = lawfirmObj.VPApprovalDate;
            }
        });

        $.ajax({
            url: getPContactNameForFirmOfficeAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                iPContactId: lawfirmObj.ContactId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.MatterStatusInfo.ContactId = lawfirmObj.ContactId;
                if (result.length > 0) {
                    $scope.MatterStatusInfo.Contact = result[0].FirstName + " " + result[0].LastName;
                    if (result[0].PhoneNo != '') { $scope.MatterStatusInfo.Contact = $scope.MatterStatusInfo.Contact + "~" + result[0].PhoneNo }
                    if (result[0].EmailAddress != '') { $scope.MatterStatusInfo.Contact = $scope.MatterStatusInfo.Contact + "~" + result[0].EmailAddress }

                }
                else {
                    $scope.MatterStatusInfo.Contact = "";
                }
            }
        });

    }

    $scope.RefreshClaimantsGrid = function () {
        $scope.flagForClaimGrid = true;
        $scope.refreshClaimantsInfoSource.read();
    }

    $scope.OptsBtnSelectProcessingOption = function () {
        $scope.showme = true;
        $scope.show_Message = false;
    }
    function checkSliderURLUpdate(id) {
        if (!$scope.updateTime || $scope.currentPanelId === id)
            $scope.updateTime = Date.now();
    }

    function GetLitigationPlanStatus() {
        var sLitigationPlanStatus = $scope.Labels.Pending;
        var submittedStatus;
        var latestDocId;
        var docVersionNo;
        var reviewedStatus;
        if (localStorageService.get("MatterType") === 'ManagedMatter') {
            if ($scope.Planning) {
                latestDocInfo = GetReportLatestDocInfo('LP');
                if (latestDocInfo !== "") {
                    var docDetail = latestDocInfo.split(',');
                    latestDocId = parseInt(docDetail[0]);
                    docVersionNo = parseInt(docDetail[1]);
                    submittedStatus = docDetail[2];
                    reviewedStatus = docDetail[3];
                    if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                        if ((submittedStatus === "UR" || submittedStatus === "UC") && reviewedStatus === "C") {
                            sLitigationPlanStatus = $scope.Labels.Consult;
                        }
                        else if (submittedStatus === "RV" && reviewedStatus === "A") {
                            sLitigationPlanStatus = $scope.Labels.Agree;
                        }
                        else {
                            if (submittedStatus === "UC" && reviewedStatus === "P")
                                sLitigationPlanStatus = $scope.Labels.Pending;
                            else
                                sLitigationPlanStatus = $scope.Labels.LFPending;
                        }
                    }
                    else {
                        if ((submittedStatus === "UR" || submittedStatus === "UC") && reviewedStatus === "C") {
                            sLitigationPlanStatus = $scope.Labels.Consult;
                        }
                        else if (submittedStatus === "RV" && reviewedStatus === "A") {
                            sLitigationPlanStatus = $scope.Labels.Agree;
                        }
                        else if (submittedStatus === "UC" && reviewedStatus === "P") {
                            sLitigationPlanStatus = $scope.Labels.Pending;
                        }
                        else {
                            sLitigationPlanStatus = $scope.Labels.DPending;
                        }
                    }
                }
                else {
                    sLitigationPlanStatus = $scope.Labels.Pending;
                }
            }
            else
                sLitigationPlanStatus = $scope.Labels.lblNotReq;
        }
        else
            sLitigationPlanStatus = $scope.Labels.lblNotReq;

        return sLitigationPlanStatus;
    }

    function GetStaffingPlanStatus(_MatterStatus) {
        var sStaffingPlanStatus = $scope.Labels.Staff_Pend;
        if (localStorageService.get("MatterType") === 'ManagedMatter') {
            if ($scope.Staffing) {
                $.ajax({
                    url: getstaffingscreencustomisationAPI,
                    data: {
                        EnvId: localStorageService.get("userProfileData").EnvId,
                        MatterId: _matterId,
                        MatterStatus: _MatterStatus,
                        CompanyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode
                    },
                    async: false,
                    cache: false,
                    dataType: "json",
                    success: function (result) {
                        switch (result.GlobalPlanStatus) {
                            case "Pending":
                                sStaffingPlanStatus = $scope.Labels.Staff_Pend;
                                break;
                            case "Submitted":
                                if (localStorageService.get("userProfileData").CompanyTypeCode == "L") {
                                    sStaffingPlanStatus = $scope.Labels.LFPending;
                                }
                                else if (localStorageService.get("userProfileData").CompanyTypeCode == "D") {
                                    sStaffingPlanStatus = $scope.Labels.DPending;
                                }
                                break;
                            case "Consult":
                                sStaffingPlanStatus = $scope.Labels.Staff_Consult;
                                break;
                            case "Agree":
                                if (result.SubmissionStatus == "Under Review") {
                                    sStaffingPlanStatus = $scope.Labels.LFPending;
                                } else
                                    sStaffingPlanStatus = $scope.Labels.Staff_Agree;
                                break;
                        }
                    }

                });
            }
            else
                sStaffingPlanStatus = $scope.Labels.lblNotReq;
        }
        else { sStaffingPlanStatus = $scope.Labels.lblNotReq; }
        return sStaffingPlanStatus;
    }

    function GetBudgettingPlanStatus() {
        var sBudgettingPlanStatus = $scope.Labels.lblBeingPrepared;

        if (localStorageService.get("MatterType") === 'ManagedMatter') {
            if ($scope.Budgeting) {
                $.ajax({
                    /*  url: getbudgetinvoicetotalAPI,*/ /*LSS- 12812*/
                    url: getbudgetStatusAndVerNbrAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        iMatterId: _matterId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        $scope.vBudgetType = result.BudgetTypeDesc;
                        switch (result.SubmissionStatus) {
                            case "Being Prepared":
                                if (result.BudReviewStatus === "P") {
                                    sBudgettingPlanStatus = $scope.Labels.Pending;
                                } else if (result.BudReviewStatus === "C") {
                                    sBudgettingPlanStatus = $scope.Labels.Staff_Consult;
                                }
                                break;
                            case "Under Review":
                                if (result.BudReviewStatus === "C") {
                                    sBudgettingPlanStatus = $scope.Labels.Staff_Consult;
                                } else {
                                    sBudgettingPlanStatus = $scope.Labels.LFPending;
                                }
                                break;
                            case "Reviewed":
                                sBudgettingPlanStatus = $scope.Labels.Staff_Agree;
                                break;
                        }
                    }
                });
            }
            else
                sBudgettingPlanStatus = $scope.Labels.lblNotReq;
        }
        else
            sBudgettingPlanStatus = $scope.Labels.lblNotReq;

        return sBudgettingPlanStatus;
    }

    //To Enable / Disable the input controls.
    if (_popupIndicator === "POPUP") {
        $('.panelBarId').attr('id', 'panelBarId');
        searchPanelBar = $("#panelBarId").kendoPanelBar().data("kendoPanelBar");
        $('#pageTitle').css('display', 'none');
        $('#menuBarPanelDesktop1').css('display', 'none');
        $('#maincntlrform').removeClass('frmMatter-topMargin');
        DisableAllInputControls();
        $scope.isPopup = true; //LSS-2054 Matter Info Popup should be read-only
    }

    $scope.CheckForForwarding = function () {
        var eventTypeId = localStorageService.get("EventTypeId");
        var panelId = localStorageService.get("PanelId");

        if (eventTypeId && panelId) {
            $scope.getCurrentPanelId(panelId);
            localStorageService.add("EventTypeIdLive", eventTypeId);//LSS-970 Task
            localStorageService.add("PanelIdLive", panelId);//LSS-970 Task
            localStorageService.remove("EventTypeId");
            localStorageService.remove("PanelId");
        }
    }

    var section = localStorageService.get("MatterSection");
    if (section) {
        switch (section) {
            case "searchPanelBar":
                $scope.ExpandPanel(searchPanelBar);
                break;
            case "statusPanel":
                $scope.ExpandPanel(statusPanel);
                break;
            case "claimPanel":
                $scope.ExpandPanel(claimPanel);
                break;
            case "claimantPanel":
                $scope.ExpandPanel(claimantPanel);
                break;
            case "countryPanel":
                $scope.ExpandPanel(countryPanel);
                break;
            case "policyPanel":
                $scope.ExpandPanel(policyPanel);
                break;
        }
        localStorageService.remove("MatterSection");
    } else {
        $scope.ExpandPanel(searchPanelBar);
        $scope.ExpandPanel(statusPanel);
        $scope.ExpandPanel(claimPanel);
        $scope.ExpandPanel(claimantPanel);
        $scope.ExpandPanel(countryPanel);
        $scope.ExpandPanel(policyPanel);
    }

    var ClaimHandlerId = sessionStorage.getItem("ClaimRepEmailID") == null ? localStorageService.get("ClaimRepEmailID") : sessionStorage.getItem("ClaimRepEmailID");
    $.ajax({
        url: getPContactNameForFirmOfficeAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            iPContactId: ClaimHandlerId
        },
        dataType: "json",
        success: function (result) {
            if (result.length > 0) {
                $scope.cRepEmailTo = result[0].EmailAddress;
            }
            else {
                $scope.cRepEmailTo = "";
            }
        }
    });

    $scope.sendEmailForAttorneyRating = function () {
        var emailTo = "";
        var emailCc = "";
        var emailbCc = "";
        var subText = "";
        var _matterId = sessionStorage.getItem("MatterId") == null ? localStorageService.get("MatterId") : sessionStorage.getItem("MatterId");
        var MatterName = sessionStorage.getItem("MatterName") == null ? "Matter: " + localStorageService.get("MatterName") : "Matter: " + sessionStorage.getItem("MatterName");
        var MatterId = sessionStorage.getItem("MatterId") == null ? "Matter Id: " + localStorageService.get("MatterId") : "Matter Id: " + sessionStorage.getItem("MatterId");
        var ClaimNumber = sessionStorage.getItem("ClaimNumber") == null ? "Claim Number: " + localStorageService.get("ClaimNumber") : "Claim Number: " + sessionStorage.getItem("ClaimNumber");
        var ClaimRep = sessionStorage.getItem("ClaimRep") == null ? "Claim Rep: " + localStorageService.get("ClaimRep") : "Claim Rep: " + sessionStorage.getItem("ClaimRep");

        emailTo = $scope.cRepEmailTo;
        subText = "Please complete attorney rating for Assure Legal Matter ID " + _matterId;

        if (emailTo !== null && emailTo !== "" || emailCc !== null && emailCc !== "") {
            urllink = " " + returnAppUrl(true) + "/#/Matter/Matter/MatterInfo/" + _matterId + "," + (($scope.MatterStatusInfo.FirmId || 0) == 0 ? 0 : $scope.MatterStatusInfo.FirmId) + ",ATTRating" + " ";

            var bodyText = "<br/> <br/>" + '<a href="' + urllink + '">' + urllink + '</a>';

            bodyText = bodyText + "<br/> </br>" + MatterName;
            bodyText = bodyText + "</br>" + MatterId;
            bodyText = bodyText + "</br>" + ClaimNumber;
            bodyText = bodyText + "</br>" + ClaimRep;

            $.ajax({
                url: sendemailAPI,
                data: {
                    envId: profileData.EnvId,
                    strTo: emailTo == null ? "" : emailTo,
                    strFrom: profileData.UserEmail,
                    strCc: emailCc,
                    strBcc: emailbCc,
                    strSubject: subText,
                    strBodyMsg: bodyText,
                    matterId: _matterId,
                    firmId: $scope.MatterStatusInfo.FirmId,
                    lastUpdatedBy: profileData.EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    //showLssNotification('', "Email Notification Sent for Attorney Rating", 'Error');
                },
                error: function (result) {
                    //showLssNotification('', "Email for attorney rating failed", 'Error');
                }
            });
        }
    };

}]);
//End Matter Select processing Option.
//Reports related functions - Begin

function GetMatterReportInfo(docTypeCode, docId) {
    $.ajax({
        url: getReportViewAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iMatId: localStorageService.get("_matterId"),
            iOccId: localStorageService.get("_matOccId"),
            iDocID: docId,
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            sDocTypeCode: docTypeCode
        },
        dataType: "json", autoBind: false,
        async: false,
        success: function (result) {
            if (docTypeCode === 'AT') {
                localStorageService.add("approachTrialRptView", result);
            } else if (docTypeCode === 'LP') {
                localStorageService.add("iCARRptView", result);
            } else if (docTypeCode === 'FE') {
                localStorageService.add("InterimRptView", result);
            }
        }
    });
}

function GetReportLatestDocInfo(docTypeCode) {
    var latestDocInfo = $.ajax({
        url: getReportLatestDocInfoAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iMatId: localStorageService.get("_matterId"),
            sDocTypeCode: docTypeCode
        },
        dataType: "json", autoBind: false,
        async: false,
    }).responseText.replace(/['"]+/g, '');

    return latestDocInfo;
}

function GetReportNewDocversion(docId, preVerNo) {
    var newDocId = $.ajax({
        url: getReportCreateNewDocVersionAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iDocID: docId,
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            preVerNo: preVerNo,
        },
        dataType: "json", autoBind: false,
        async: false,
    }).responseText.replace(/['"]+/g, '');

    return newDocId;
}

function SubmitDocument(docId, verNo, docTypeCode, reviewedStatus, msg, firmid, EventTypeIdLive, MatterName, ClaimNumber, strMsg1, strMsg2, strMsg3, strMsg4) {
    $.ajax({
        url: submitDocumentAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iMatId: localStorageService.get("_matterId"),
            iOccId: localStorageService.get("_matOccId"),
            iDocId: docId,
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            sDocTypeCode: docTypeCode,
            sVerNo: verNo,
            sCompanyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
            sReviewStatusCode: reviewedStatus,
            sUserEmail: localStorageService.get("userProfileData").UserEmail,
            sFirstName: localStorageService.get("userProfileData").FirstName,
            sLastName: localStorageService.get("userProfileData").LastName,
            firmid: firmid,
            EventTypeIdLive: typeof EventTypeIdLive !== 'undefined' ? EventTypeIdLive : 0,
            AuxClaimRepEmail: localStorageService.get("Aux_Claim_Rep_Email"),
            MatterName: MatterName,
            ClaimNumber: ClaimNumber,
            ASTERISK_CLAIM_NO_EMAIL_SUBJECT: localStorageService.get("ASTERISK_CLAIM_NO_EMAIL_SUBJECT")
        },
        dataType: "json",
        async: true, autoBind: false,
        success: function (result) {
            if (result == null)
                result = msg;
            else {
                var msgs = result.split(",");
                var usermsg = "";
                for (var i = 0; i < msgs.length; i++) {
                    var val = msgs[i];
                    var addl = "";
                    if (msgs[i].indexOf("strMsg1") >= 0 || msgs[i].indexOf("strMsg2") >= 0 || msgs[i].indexOf("strMsg3") >= 0) {
                        var strsub = msgs[i].split("~");
                        val = strsub[0];
                        if (strsub.length > 1)
                            addl = strsub[1];
                    }

                    switch (val) {
                        case "strMsg1": {
                            usermsg = strMsg1 + addl;
                        }
                            break;
                        case "strMsg2": {
                            usermsg = usermsg + strMsg2 + addl;
                        }
                            break;
                        case "strMsg3": {
                            usermsg = usermsg + strMsg3 + "<br/>" + addl;
                        }
                            break;
                        case "strMsg4": {
                            usermsg = usermsg + strMsg3;
                        }
                            break;
                        case "strMsg5": {
                            usermsg = usermsg + strMsg4;
                        }
                            break;
                    }
                }
            }
            bootbox.alert({
                message: usermsg,
                title: "Confirmation"
            });
        }
    });
}

// Added new overload method for ICAR
function SubmitDocumentICAR(docId, verNo, docTypeCode, reviewedStatus, msg, firmid, EventTypeIdLive, MatterName, ClaimNumber, strMsg1, strMsg2, strMsg3, strMsg4) {
    $.ajax({
        url: submitDocumentAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iMatId: localStorageService.get("_matterId"),
            iOccId: localStorageService.get("_matOccId"),
            iDocId: docId,
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            sDocTypeCode: docTypeCode,
            sVerNo: verNo,
            sCompanyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
            sReviewStatusCode: reviewedStatus,
            sUserEmail: localStorageService.get("userProfileData").UserEmail,
            sFirstName: localStorageService.get("userProfileData").FirstName,
            sLastName: localStorageService.get("userProfileData").LastName,
            firmid: firmid,
            EventTypeIdLive: typeof EventTypeIdLive !== 'undefined' ? EventTypeIdLive : 0,
            AuxClaimRepEmail: localStorageService.get("Aux_Claim_Rep_Email"),
            MatterName: MatterName,
            ClaimNumber: ClaimNumber,
            ASTERISK_CLAIM_NO_EMAIL_SUBJECT: localStorageService.get("ASTERISK_CLAIM_NO_EMAIL_SUBJECT")
        },
        dataType: "json",
        async: true, autoBind: false,
        success: function (result) {
            if (result == null)
                result = msg;
            else {
                var msgs = result.split(",");
                var usermsg = "";
                for (var i = 0; i < msgs.length; i++) {
                    var val = msgs[i];
                    var addl = "";
                    if (msgs[i].indexOf("strMsg2") >= 0 || msgs[i].indexOf("strMsg3") >= 0) {
                        var strsub = msgs[i].split("~");
                        val = strsub[0];
                        addl = strsub[1];
                    }

                    switch (val) {
                        case "strMsg1": {
                            usermsg = strMsg1;
                        }
                            break;
                        case "strMsg2": {
                            usermsg = usermsg + strMsg2 + addl;
                        }
                            break;
                        case "strMsg3": {
                            usermsg = usermsg + strMsg3 + "<br/>" + addl;
                        }
                            break;
                        case "strMsg4": {
                            usermsg = usermsg + strMsg3;
                        }
                            break;
                        case "strMsg5": {
                            usermsg = usermsg + strMsg4;
                        }
                            break;
                    }
                }
                var errorMessage = result.split(",");
                if (errorMessage.length > 2 && errorMessage[2] != "") {
                    var msg = "<br>" + errorMessage[2];
                    showLssMessage("Legal Solutions Suite", "Data Exchange Failed." + msg, "warning", true);
                    //Added code to show DX error message on ICAR save.
                    //ayushi
                }
            }
            bootbox.alert({
                message: usermsg,
                buttons: {
                    ok: {
                        label: localStorageService.get("commonLabels").lblCOk
                    }
                },
                title: localStorageService.get("commonLabels").lblConfirmation
            });
        }
    });
}


function PrintDocument(data) {
    var printWindow = window.open('', '', 'menubar=0,location=0,left=250,height=700,width=700');
    printWindow.document.write('<html><head><title></title>');
    printWindow.document.write('</head><body >');
    printWindow.document.write(data);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
}
function DisableAllInputControls() {
    $('#menuBarPanelDesktopm').hide(); //Hide the matter info submenu icons (For Desktop).
    $('#menuBarPanelMob').hide(); //Hide the matter info submenu icons (For Mobile/tables).

    //Fade the entire matterinfo div
    $('#MatterInfoMainDiv').fadeTo('slow', .9);
    $('#MatterInfoMainDiv').append('<div style="position:absolute; top:0;left:0;width: 100%;height:100%;z-index:2;opacity:0.4;filter: alpha(opacity = 50)"></div>');
}

function claimGridDataFilter() {
    var claimGridData = $("#claimGrid").data("kendoGrid").dataSource.data();

    var caseType = [];
    var primaryClaimant = $.grep(claimGridData, function (e) { return e.PrimaryClaimantInd == 'Yes'; });
    if (primaryClaimant && primaryClaimant.length > 0) {
        caseType.push(primaryClaimant[0].SpecialityDetails.SelectedItem);
        caseType.push(primaryClaimant[0].SpecialityName);
        caseType.push(primaryClaimant[0].OpposingCounsel);
    }
    return caseType;
}

//Reports related functions - End
function validateEmail(email) {
    let re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).trim().toLowerCase());
}
