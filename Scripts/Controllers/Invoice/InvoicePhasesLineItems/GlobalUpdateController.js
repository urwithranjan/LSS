lssMvcApp.controllerProvider.register("GlobalUpdateCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', '$route', '$filter', function ($scope, $controller, $timeout, $parse, $http, commonLssService, $route, $filter) {
    updateTokens();
    commonLssService.setTitle("Global Update");
    
    var lstTrackCodes = [];
    var lstComplianceCodes = [];
    var _selectedInvoiceIds = localStorageService.get("selectedinvoices").split(",");
    var xSortValue = true;
    var lstAppliedTrackCodes = [];
    var lstAppliedCompCodes = [];
    var lstSelectedTrackCode = [];
    var lstSelectedCompCode = [];
    var ClearScreen = true;
    var invid = null;
    $scope.IsError = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.PhaseCode = localStorageService.get("invPhaseCode");
    $scope.AllowReconTrackCodes = localStorageService.get("isReconTCAllowed"); // AllowReconTrackCodes === "Y" >>> Enable TrackCodes for Recon phase
    $scope.ShowGUDetailsEntryPage = true;
    $scope.ShowClearbtn = true;
    $scope.ShowCloseButton = false;
    $scope.DisableUpdatebtn = false;
    $scope.TextLengthVal = 0;
    $scope.ExtTextLengthVal = 0;
    $scope.btnGlobalUpdate = "Continue"; //$scope.Labels.btnContinue;
    $scope.btnGlobalClear = $scope.Labels.btnClear;
    $scope.btnGlobalBack = $scope.Labels.btnBack;
    $scope.FeeReductionVal = $scope.Labels.ZeroVal;
    $scope.ExpReductionVal = $scope.Labels.ZeroVal;
    $scope.GobalUpdateApplied = false;
    $scope.LIUpdatedCount = 0;
    $scope.LITotalCount = 0;

    $scope.GlobalUpdateDetails = new kendo.data.DataSource({
        schema: {
            model: {
                CodingNotesInfo: "CodingNotesInfo",
                ExternalNotesInfo: "ExternalNotesInfo",
                NLCommentsInfo: "NLCommentsInfo",
                ComplianceCodesInfo: "ComplianceCodesInfo",
                TrackCodesInfo: "TrackCodesInfo",
                FlatReductionInfo: "FlatReductionInfo",
                RCOCodingNotesInfo: "RCOCodingNotesInfo",
                RCOGiveBackInfo: "RCOGiveBackInfo",
                RCODetailRowAmt: "RCODetailRowAmt"
            }
        }
    });

    $("#txtRate").kendoNumericTextBox({
        spinners: false
    });

    $("#txtUnit").kendoNumericTextBox({
        spinners: false
    });

    $("#txtIncByPercentage").kendoNumericTextBox({
        spinners: false,
        max: 100,
        min: 0
    });

    $("#txtRCODetailAmnt").kendoNumericTextBox({
        spinners: false
    });

    var Ratetxtbox = $("#txtRate").data("kendoNumericTextBox");
    var Unittxtbox = $("#txtUnit").data("kendoNumericTextBox");
    $scope.IncByPercenttxtbox = $("#txtIncByPercentage").data("kendoNumericTextBox");
    $scope.RCODetailAmttxtbox = $("#txtRCODetailAmnt").data("kendoNumericTextBox");

    Ratetxtbox.bind("change", function () {
        if ($scope.chkCCDollarPercent === "P") {
            if (Ratetxtbox.value() !== null && Ratetxtbox.value() !== "") {
                $("#lblUnit").addClass("lbl_disabled");
                Unittxtbox.enable(false);
            }
            else {
                $("#lblUnit").removeClass("lbl_disabled");
                Unittxtbox.enable(true);
            }
        }
    });

    Unittxtbox.bind("change", function () {
        if ($scope.chkCCDollarPercent === "P") {
            if (Unittxtbox.value() !== null && Unittxtbox.value() !== "") {
                $("#lblRate").addClass("lbl_disabled");
                Ratetxtbox.enable(false);
            }
            else {
                $("#lblRate").removeClass("lbl_disabled");
                Ratetxtbox.enable(true);
            }
        }
    });

    $scope.IncByPercenttxtbox.bind("change", function () {
        if ($scope.RCODetailAmttxtbox.value() != "") {
            $scope.RCODetailAmttxtbox.value("");
        }
    });

    $scope.RCODetailAmttxtbox.bind("change", function () {
        if ($scope.IncByPercenttxtbox.value() != "") {
            $scope.IncByPercenttxtbox.value("");
        }
    });

    $('#txtCodingNotes1').keyup(function () {
        $scope.TextLengthVal = $('#txtCodingNotes1').val().length;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    });

    $('#txtRCOCodingNotes').keyup(function () {
        $scope.RCOTextLengthVal = $('#txtRCOCodingNotes').val().length;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    });

    $("#btnClose").on("click", function () {
        $('.vwpanel-close').click();
    });
    $("#btnUpdate").on("click", function () {
        $scope.IsError = false;
        if ($scope.btnGlobalUpdate == "Continue") {
            BuildGlobalUpdateDetails();
            if (!$scope.IsError) {
                localStorageService.add('saveflag', 'Y');
                $('#btnUpdate').find('.mdi').removeClass('mdi-plex');
                $('#btnUpdate').find('.mdi').addClass('mdi-update');
                $scope.ShowGUDetailsEntryPage = false;
                $scope.ShowBackButton = true;
                $scope.ShowClearbtn = false;
                CustomiseGUDetailsViewSection();
                CustomiseUpdateBtn();
                $scope.GobalUpdateApplied = false;
            }
        }
        else {
            SaveGlobalUpdateDetails();
        }
    });

    $("#btnClear").on("click", function () {
        ClearGlobalObjects();
        $scope.chkCCNApplyRemove = "A";
        $scope.chkExNApplyRemove = "A";
        $scope.CodingNotes = "";
        $scope.ExternalNotes = "";
        $scope.TextLengthVal = 0;
        $scope.chkNCApplyRemove = "A";
        $scope.NLComments = "";
        $scope.FeeReductionVal = "0.00";
        $scope.FeeReductionReason = "";
        $scope.ExpReductionVal = "0.00";
        $scope.ExpReductionReason = "";
        $scope.FeeExpInvoiceId = 0;
        $scope.TrackCodeVal = "";
        $scope.chkTrkApplyRemove = "A";
        $scope.chkCCApplyRemove = "A";
        $scope.chkCCDollarPercent = "D";
        Ratetxtbox.value("");
        Unittxtbox.value("");
        $scope.CompCodeVal = "";
        lstTrackCodes = [];
        lstComplianceCodes = [];
        lstAppliedTrackCodes = [];
        lstAppliedCompCodes = [];
        $scope.chkRCONotesApplyRemove = "A"
        $scope.RCOCodingNotes = "";
        $scope.RCOTextLengthVal = 0;
        $scope.IncByPercenttxtbox.value("");
        $scope.RCODetailAmttxtbox.value("");
        $scope.DisableUpdatebtn = false;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    });

    $("#btnBack").on("click", function () {
        $scope.IsError = false;
        $scope.ShowGUDetailsEntryPage = true;
        $scope.ShowBackButton = false;
        $scope.ShowClearbtn = true;
        $scope.DisableUpdatebtn = false;
        $scope.btnGlobalUpdate = "Continue";
        if (ClearScreen)
            $("#btnClear").click();
    });

    function CustomiseGUDetailsViewSection() {

        $scope.CodingNotesData = $scope.CodingNotesInfo !== null;
        $scope.ExternalNotesData = $scope.ExternalNotesInfo !== null;
        $scope.NotificationCommentsData = $scope.NLCommentsInfo !== null;
        $scope.ComplianceCodeData = $scope.ComplianceCodesInfo !== null;
        $scope.TrackCodeData = $scope.TrackCodesInfo !== null;
        $scope.RCOCodingNotesData = $scope.RCOCodingNotesInfo !== "";
        $scope.RCOGiveBackData = $scope.IncByPercenttxtbox.value() !== "" && $scope.IncByPercenttxtbox.value() !== null;
        $scope.RCODetailRowData = $scope.RCODetailAmttxtbox.value() !== "" && $scope.RCODetailAmttxtbox.value() !== null;
        $scope.FeeReductionAmts = true;
        $scope.ExpenseReductionAmts = true;
    }

    function CustomiseUpdateBtn() {
        if (($scope.GlobalUpdateDetails.CodingNotesInfo == null) && ($scope.GlobalUpdateDetails.ExternalNotesInfo == null) && ($scope.GlobalUpdateDetails.NLCommentsInfo == null) && ($scope.GlobalUpdateDetails.TrackCodesInfo == null)
            && ($scope.GlobalUpdateDetails.ComplianceCodesInfo == null) && ($scope.FlatReductionInfo == null) && ($scope.RCOCodingNotesInfo == "" || $scope.RCOCodingNotesInfo == null) && ($scope.RCOGiveBackInfo == "" || $scope.RCOGiveBackInfo == null))
            $scope.DisableUpdatebtn = true;
        else
            $scope.DisableUpdatebtn = false;

        $scope.btnGlobalUpdate = "Update";
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    function BuildGlobalUpdateDetails() {
        ClearGlobalObjects();
        if ($scope.PhaseCode !== "IRE") {
            $scope.AddCompCode(false, true);
            if (!$scope.IsError) {
                $scope.AddTrackCode(false, true);
                if (!$scope.IsError) {
                    BuildCodingDetails();
                    BuildExternalDetails();
                    BuildNotificationComments();
                    BuildFlatReductionDetails();
                    BuildTrackCodeDetails();
                    BuildComplianceCodeDetails();
                }
            }
        }
        else {
            $scope.AddTrackCode(false, true);
            BuildRCOCodingDetails();
            BuildRCOGiveBackDetails();
            BuildTrackCodeDetails();
            BuildFlatReductionDetails();
        }
        //Fill the Global Object
        if (!$scope.IsError) {
            FillGlobalUpdateDetails();
        }
    }

    function ClearGlobalObjects() {
        $scope.CodingNotesInfo = null;
        $scope.ExternalNotesInfo = null;
        $scope.NLCommentsInfo = null;
        $scope.FlatReductionInfo = null;
        $scope.TrackCodesInfo = null;
        $scope.ComplianceCodesInfo = null;
        $scope.RCOCodingNotesInfo = null;
        $scope.RCOGiveBackInfo = null;
        $scope.RCODetailRowAmt = null;
        $scope.DisableUpdatebtn = false;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    function SaveGlobalUpdateDetails() {
        $scope.hideLoading = true;
        $.ajax({
            url: saveLIGlobalUpdateDetailsAPI,
            method: "POST",
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                EmpId: localStorageService.get("userProfileData").EmployeeId,
                InvoiceIds: _selectedInvoiceIds.join(','),
                InvPhase: $scope.PhaseCode,
                GlobalUpdateInfo: JSON.stringify($scope.GlobalUpdateDetails),
                xSortflag: xSortValue,
                CriteriaXMlForGlobalUpdate: localStorageService.get("CriteriaXMlForGlobalUpdate")

            },
            cache: false,
            success: function (result) {
                if (result.includes($scope.Labels.RCONoGiveBack)) {
                    bootbox.alert({ message: $scope.Labels.RCONoGiveBackMsg, title: $scope.Labels.LegalSolutionsSuite });
                    ClearScreen = false;
                    $("#btnBack").click();
                    ClearScreen = true;
                }

                showLssNotification('', $scope.Labels.UpdateMsg, 'success');
                if (parseFloat($scope.FeeReductionVal) == 0)
                    $scope.FeeReductionAmts = false;
                if (parseFloat($scope.ExpReductionVal) == 0)
                    $scope.ExpenseReductionAmts = false;
                $scope.DisableUpdatebtn = true;
                $scope.ShowBackButton = false;
                $scope.ShowCloseButton = true;
                $scope.GobalUpdateApplied = true;
                var resultLI = result.split(',');
                $scope.LIUpdatedCount = resultLI[0];
                if ($scope.GlobalUpdateDetails.ComplianceCodesInfo !== null && $scope.GlobalUpdateDetails.ComplianceCodesInfo.length > 1) {
                    $scope.LIUpdatedCount = $scope.Labels.LineItemUpdatedMultiple;
                }
                $scope.LITotalCount = resultLI[1];
                if (document.getElementById('DismissChkBox').checked) {
                    $('.vwpanel-close').click();
                }
                else {
                    $scope.ShowBackButton = true;
                }

                $scope.hideLoading = false;

                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            },
            error: function (result) {

                alert(result);
            }
        });
    }
    $(".vwpanel-close").click(function () {
        if (localStorageService.get('saveflag') == 'Y') {
            localStorageService.remove('saveflag')
        }
        else {
            localStorageService.add('saveflag', 'N')
            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        }
    });

    function FillGlobalUpdateDetails() {
        $scope.GlobalUpdateDetails.CodingNotesInfo = $scope.CodingNotesInfo;
        $scope.GlobalUpdateDetails.ExternalNotesInfo = $scope.ExternalNotesInfo;
        $scope.GlobalUpdateDetails.NLCommentsInfo = $scope.NLCommentsInfo;
        $scope.GlobalUpdateDetails.FlatReductionInfo = $scope.FlatReductionInfo;
        $scope.GlobalUpdateDetails.TrackCodesInfo = $scope.TrackCodesInfo;
        $scope.GlobalUpdateDetails.ComplianceCodesInfo = $scope.ComplianceCodesInfo;
        $scope.GlobalUpdateDetails.RCOCodingNotesInfo = $scope.RCOCodingNotesInfo;
        $scope.GlobalUpdateDetails.RCOGiveBackInfo = $scope.RCOGiveBackInfo;
        $scope.GlobalUpdateDetails.RCODetailRowAmt = $scope.RCODetailRowAmt;
    }

    function BuildRCOCodingDetails() {
        if ($scope.RCOCodingNotes !== undefined && $scope.RCOCodingNotes !== null && $scope.RCOCodingNotes !== "" && $scope.chkRCONotesApplyRemove == "A") {
            var today = new Date();
            today = today.toLocaleString().slice(0, 10);
            today = today.replace(',', '').replace(' ', '');
            //ReconNote = ((ReconNotePre != "") ? ReconNotePre + "," : "") + today + ": " + ReconNoteCur;
            $scope.RCOCodingNotesInfo = "A~" + today + ": " + $scope.RCOCodingNotes;
            //$scope.RCOCodingNotesInfo = "A~" + $scope.RCOCodingNotes;
        }
        else if ($scope.chkRCONotesApplyRemove == "R") {
            $scope.RCOCodingNotesInfo = "R"
        }
        else {
            $scope.RCOCodingNotesInfo = "";
        }
    }

    function BuildRCOGiveBackDetails() {
        if ($scope.IncByPercenttxtbox.value() !== "" && $scope.IncByPercenttxtbox.value() !== null) {
            if ($scope.chkRCORateUnits === "R")
                $scope.RCOGiveBackInfo = "R~PCT~" + $scope.IncByPercenttxtbox.value();
            else
                $scope.RCOGiveBackInfo = "U~PCT~" + $scope.IncByPercenttxtbox.value();
        }
        else if ($scope.RCODetailAmttxtbox.value() !== "" && $scope.RCODetailAmttxtbox.value() !== null) {
            $scope.RCOGiveBackInfo = "C~" + $scope.RCODetailAmttxtbox.value();
            $scope.RCODetailRowAmt = $scope.RCODetailAmttxtbox.value();
        }
        else {
            $scope.RCOGiveBackInfo = "";
        }
    }

    function BuildCodingDetails() {
        var CodingNotesObj;
        if (($scope.CodingNotes !== undefined && $scope.CodingNotes !== null && $scope.CodingNotes !== "" && $scope.chkCCNApplyRemove == "A") || ($scope.chkCCNApplyRemove == "R")) {
            CodingNotesObj = JSON.parse('{"CodingNotes":"' + $scope.CodingNotes.replace(/\n/g, '\\n').replace(/"/g, '\'') + '","Action":"' + ($scope.chkCCNApplyRemove == "A" ? "I" : "D") + '"}');
            $scope.CodingNotesInfo = CodingNotesObj;
        }
    }
    function BuildExternalDetails() {
        var ExternalNotesObj;
        if (($scope.ExternalNotes !== undefined && $scope.ExternalNotes !== null && $scope.ExternalNotes !== "" && $scope.chkExNApplyRemove == "A") || ($scope.chkExNApplyRemove == "R")) {
            ExternalNotesObj = JSON.parse('{"ExternalNotes":"' + $scope.ExternalNotes.replace(/\n/g, '\\n').replace(/"/g, '\'') + '","Action":"' + ($scope.chkExNApplyRemove == "A" ? "I" : "D") + '"}');
            $scope.ExternalNotesInfo = ExternalNotesObj;
        }
    }
    function BuildNotificationComments() {
        var NLCommentsObj;
        if (($scope.NLComments !== undefined && $scope.NLComments !== null && $scope.NLComments !== "" && $scope.chkNCApplyRemove == "A") || ($scope.chkNCApplyRemove == "R")) {
            NLCommentsObj = JSON.parse('{"Comment":"' + $scope.NLComments.replace(/\n/g, '\\n').replace(/"/g, '\'') + '","Action":"' + ($scope.chkNCApplyRemove == "A" ? "I" : "D") + '"}');
            $scope.NLCommentsInfo = NLCommentsObj;
        }
    }

    function BuildFlatReductionDetails() {
        var FlatReductionObj;
        if (localStorageService.get("FlatReductionAmntInfo") !== null && ($scope.FeeReductionVal != "0.00" || $scope.ExpReductionVal != "0.00")) {
         if (parseFloat($scope.FeeReductionVal) > 0)
                $scope.FeeReductionVal = "-" + $scope.FeeReductionVal;
         if (parseFloat($scope.ExpReductionVal) > 0)
                $scope.ExpReductionVal = "-" + $scope.ExpReductionVal;

            FlatReductionObj = JSON.parse('{"InvoiceId":"' + $scope.FeeExpInvoiceId + '","FeeReductionAmnt":"' + $scope.FeeReductionVal + '","FeeReductionReason":"' + $scope.FeeReductionReason + '","ExpenseReductionAmnt":"' + $scope.ExpReductionVal + '","ExpenseReductionReason":"' + $scope.ExpReductionReason + '"}');
            $scope.FlatReductionInfo = FlatReductionObj;
        }
    }

    function BuildTrackCodeDetails() {
        if (lstTrackCodes !== undefined && lstTrackCodes.length > 0)
            $scope.TrackCodesInfo = lstTrackCodes;
        else $scope.TrackCodesInfo = null;
    }

    function BuildComplianceCodeDetails() {
        if (lstComplianceCodes !== undefined && lstComplianceCodes.length > 0)

            $scope.ComplianceCodesInfo = lstComplianceCodes;
    }


    $scope.$watch('chkCCNApplyRemove', function (value) {
        if ($scope.chkCCNApplyRemove === "R") {
            $scope.CodingNotes = "";
            $("#txtCodingNotes1").prop("disabled", true).addClass("k-state-disabled");
        }
        else {
            $("#txtCodingNotes1").prop("disabled", false).removeClass("k-state-disabled");
        }
    });
    $scope.$watch('chkExNApplyRemove', function (value) {
        if ($scope.chkExNApplyRemove === "R") {
            $scope.ExternalNotes = "";
        }
    });
    $scope.$watch('chkRCONotesApplyRemove', function (value) {
        if ($scope.chkRCONotesApplyRemove === "R") {
            $scope.RCOCodingNotes = "";
            $("#txtRCOCodingNotes").prop("disabled", true).addClass("k-state-disabled");
        }
        else {
            $("#txtRCOCodingNotes").prop("disabled", false).removeClass("k-state-disabled");
        }
    });

    $scope.$watch('chkNCApplyRemove', function (value) {
        if ($scope.chkNCApplyRemove === "R") {
            $scope.NLComments = "";
        }
    });

    $scope.$watch('chkCCApplyRemove', function (value) {
        if ($scope.chkCCApplyRemove === "R") {
            $("#chkCCDollar").attr('disabled', true);
            $("#chkCCPercent").attr('disabled', true);
            $("#lblRate").addClass("lbl_disabled");
            $("#lblUnit").addClass("lbl_disabled");
            Ratetxtbox.value("");
            Unittxtbox.value("");
            Ratetxtbox.enable(false);
            Unittxtbox.enable(false);
        }
        else {
            $("#chkCCDollar").attr('disabled', false);
            $("#chkCCPercent").attr('disabled', false);
            $("#lblRate").removeClass("lbl_disabled");
            $("#lblUnit").removeClass("lbl_disabled");
            Ratetxtbox.enable(true);
            Unittxtbox.enable(true);
        }
    });

    $scope.$watch('chkCCDollarPercent', function (value) {
        Ratetxtbox.value("");
        Unittxtbox.value("");
        Ratetxtbox.enable(true);
        Unittxtbox.enable(true);
        $("#lblRate").removeClass("lbl_disabled");
        $("#lblUnit").removeClass("lbl_disabled");
        if ($scope.chkCCDollarPercent === "D") {
            if ($scope.PhaseCode !== "RES") {
                $scope.RateLabel = $scope.Labels.AuditedRate;
                $scope.UnitsLabel = $scope.Labels.AuditedUnits;
            }
            else if ($scope.PhaseCode === "RES") {
                $scope.RateLabel = $scope.Labels.FinalRate;
                $scope.UnitsLabel = $scope.Labels.FinalUnits;
            }
        }
        else if ($scope.chkCCDollarPercent === "P") {
            $scope.RateLabel = $scope.Labels.RateReduction;
            $scope.UnitsLabel = $scope.Labels.UnitsReduction;
        }
    });

    $scope.AddCompCodeByKey = function (e) {
        if (e.keyCode === kendo.keys.TAB) {
            var pCode = localStorageService.get("invPhaseCode");
            if ($scope.CompCodeVal !== undefined && $scope.CompCodeVal !== null && $scope.CompCodeVal !== "") {
                if ($scope.compcodeDatasource != null && invid == _selectedInvoiceIds[0]) {
                    invid = _selectedInvoiceIds[0];
                }
                else {
                    $.ajax({
                        url: getComplianceCodesAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            invoiceId: _selectedInvoiceIds[0],
                            CurrentPhaseCode: ""
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            $scope.compcodeDatasource = result;
                            invid = _selectedInvoiceIds[0];
                        }, error: function (result) {
                        }
                    });
                }

                var codes = $scope.CompCodeVal.split(',');
                var invCC = "";
                for (var c = 0; c < codes.length; c++) {
                    if (codes[c] !== "") {
                        var compcode = $scope.compcodeDatasource.filter(function (obj) {
                            return obj.ComplianceCd.toUpperCase() == codes[c].trim().toUpperCase();
                        });

                        if (pCode === "RES" && $scope.chkCCApplyRemove === "A" && (compcode.length > 0 && compcode[0].RedTypeCD === "FR")) {
                            if (invCC === "") { invCC = codes[c]; } else { invCC = invCC + "," + codes[c]; }
                        }

                        if (compcode.length === 0) { if (invCC === "") { invCC = codes[c]; } else { invCC = invCC + "," + codes[c]; } }
                    }
                }

                if (invCC !== "") {
                    $("#txtCompCode").select();
                    $scope.IsError = true;
                    showLssNotification('Error', 'Invalid Compliance Code:' + invCC, 'error');
                    return;
                }

                var addedCCcode = $scope.compcodeDatasource.filter(function (obj) {
                    return obj.ComplianceCd.toUpperCase() == codes[0].toUpperCase();
                });

                //TODO: LSS-5027
                var RateValue = "";
                var UnitValue = "";
                if ($scope.chkCCApplyRemove === "A") {
                    if ($scope.chkCCDollarPercent === "D" && addedCCcode.length > 0) {
                        if (addedCCcode[0].MaxRate === "N/A")
                            Ratetxtbox.value();
                        else Ratetxtbox.value(addedCCcode[0].MaxRate);
                        if (addedCCcode[0].MaxUnits === "N/A")
                            Unittxtbox.value();
                        else Unittxtbox.value(addedCCcode[0].MaxUnits);
                    }
                }
                if ($scope.chkCCDollarPercent === "D") {
                    if (RateValue === null)
                        RateValue = "";
                    else if ((RateValue === "-1.0000") || (RateValue === "-1.00") || (RateValue === "N/A"))
                        RateValue = "-1";

                    if (UnitValue === null)
                        UnitValue = "";
                    else if ((UnitValue === "-1.0000") || (UnitValue === "-1.00") || (UnitValue === "N/A"))
                        UnitValue = "-1";
                }
                else {
                    if (RateValue === null)
                        RateValue = "0.00";
                    else
                        RateValue = parseFloat(RateValue * 0.01).toFixed(4);

                    if (UnitValue === null)
                        UnitValue = "0.00";
                    else
                        UnitValue = parseFloat(UnitValue * 0.01).toFixed(4);
                }
            }
        }
    }
    $scope.AddCompCode = function (FromButtonClick, FromGlobalButton) {
        if (FromButtonClick || FromGlobalButton) {
            var pCode = localStorageService.get("invPhaseCode");
            if ($scope.CompCodeVal !== undefined && $scope.CompCodeVal !== null && $scope.CompCodeVal !== "") {
                if ($scope.compcodeDatasource != null && invid == _selectedInvoiceIds[0]) {
                    invid = _selectedInvoiceIds[0];
                }
                else {
                    $.ajax({
                        url: getComplianceCodesAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            invoiceId: _selectedInvoiceIds[0],
                            CurrentPhaseCode: ""
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            $scope.compcodeDatasource = result;
                            invid = _selectedInvoiceIds[0];
                        }, error: function (result) {
                        }
                    });
                }
                var codes = $scope.CompCodeVal.split(',');
                if (codes.length > 0) {

                    var invCC = "";
                    var valCC = "";
                    for (var c = 0; c < codes.length; c++) {
                        if (codes[c] !== "") {
                            var compcode = $scope.compcodeDatasource.filter(function (obj) {
                                return obj.ComplianceCd.toUpperCase() == codes[c].trim().toUpperCase();
                            });

                            if (pCode === "RES" && $scope.chkCCApplyRemove === "A" && (compcode.length > 0 && compcode[0].RedTypeCD === "FR")) {
                                if (invCC === "") { invCC = codes[c]; } else { invCC = invCC + "," + codes[c]; }
                            } else {
                                if (compcode.length === 0) { if (invCC === "") { invCC = codes[c]; } else { invCC = invCC + "," + codes[c]; } }
                                else { if (valCC === "") { valCC = codes[c]; } else { valCC = valCC + "," + codes[c]; } }
                            }
                        }
                    }

                    if (invCC !== "") {
                        $("#txtCompCode").select();
                        $scope.IsError = true;
                        showLssNotification('Error', 'Invalid Compliance Code:' + invCC, 'error');
                        return;
                    }

                    codes = valCC.split(',');

                    for (var i = 0; i < codes.length; i++) {

                        var code = codes[i].replace(' ', '');

                        var addedCCcode = $scope.compcodeDatasource.filter(function (obj) {
                            return obj.ComplianceCd.toUpperCase() == code.toUpperCase();
                        });

                        //TODO: LSS-5027
                        var RateValue = "";
                        var UnitValue = "";

                        if (i === 0) {
                            RateValue = Ratetxtbox.value();
                            UnitValue = Unittxtbox.value();
                        }

                        if ($scope.chkCCApplyRemove === "A") {
                            if ($scope.chkCCDollarPercent === "D" && addedCCcode.length > 0) {

                                if (RateValue === "N/A") {
                                    RateValue = "-1";
                                }

                                if (RateValue === "") {
                                    RateValue = addedCCcode[0].MaxRate;
                                }

                                if (RateValue === null) {
                                    RateValue = addedCCcode[0].MaxRate;
                                }

                                if (UnitValue === "N/A") {
                                    UnitValue = "-1";
                                }

                                if (UnitValue === "") {
                                    UnitValue = addedCCcode[0].MaxUnits;
                                }

                                if (UnitValue === null) {
                                    UnitValue = addedCCcode[0].MaxUnits;
                                }

                            }
                        }
                        if ($scope.chkCCDollarPercent == "D") {
                            if (RateValue === null)
                                RateValue = "";
                            else if ((RateValue === "-1.0000") || (RateValue === "-1.00") || (RateValue === "N/A"))
                                RateValue = "";

                            if (UnitValue === null)
                                UnitValue = "";
                            else if ((UnitValue === "-1.0000") || (UnitValue === "-1.00") || (UnitValue === "N/A"))
                                UnitValue = "";
                        }
                        else {
                            if (RateValue === null)
                                RateValue = "0.00";
                            else
                                RateValue = parseFloat(RateValue * 0.01).toFixed(4);

                            if (UnitValue === null)
                                UnitValue = "0.00";
                            else
                                UnitValue = parseFloat(UnitValue * 0.01).toFixed(4);
                        }

                        if (addedCCcode.length > 0) {
                            //LSS-5619
                            var matchingItems = null;
                            matchingItems = lstComplianceCodes.filter(function (element) {
                                return element.Code.toUpperCase() == addedCCcode[0].ComplianceCd.toUpperCase()
                            });

                            if (matchingItems.length == 0) {
                                lstComplianceCodes.push({
                                    Action: $scope.chkCCApplyRemove == "A" ? "I" : "D",
                                    Code: addedCCcode[0].ComplianceCd,
                                    Desc: addedCCcode[0].ComplianceDesc,
                                    Type: addedCCcode[0].LineItemType,
                                    RateIndicator: $scope.chkCCDollarPercent,
                                    AuditedRate: $scope.chkCCDollarPercent == "D" ? RateValue : "",
                                    AuditedUnits: $scope.chkCCDollarPercent == "D" ? UnitValue : "",
                                    MaxRate: addedCCcode[0].MaxRate == "N/A" ? "-1" : addedCCcode[0].MaxRate,
                                    MaxUnits: addedCCcode[0].MaxUnits == "N/A" ? "-1" : addedCCcode[0].MaxUnits,
                                    ReductionType: addedCCcode[0].RedTypeCD,
                                    RatePercentage: $scope.chkCCDollarPercent == "P" ? RateValue : "",
                                    UnitsPercentage: $scope.chkCCDollarPercent == "P" ? UnitValue : ""
                                });
                            }
                        }
                        else {
                            $("#txtCompCode").select();
                            $scope.IsError = true;
                            showLssNotification('Error', 'Invalid Compliance Code', 'error');
                            return;
                        }

                        if ($scope.chkCCApplyRemove === "A") {

                            if (((Ratetxtbox.value() !== "" && Ratetxtbox.value() !== null) || (Unittxtbox.value() !== "" && Unittxtbox.value() !== null)) && ($scope.CompCodeVal === undefined || $scope.CompCodeVal === null || $scope.CompCodeVal === "")) {
                                $scope.IsError = true;
                                lstComplianceCodes = lstComplianceCodes.filter(function (el) {
                                    return el.Code.toUpperCase() != addedCCcode[0].ComplianceCd.toUpperCase()
                                });
                                $scope.ComplianceCodesInfo = lstComplianceCodes;
                                showLssNotification("", $scope.Labels.NOCCAddRate, 'warning');
                                //bootbox.alert({ message: $scope.Labels.NOCCAddRate, title: $scope.Labels.LegalSolutionsSuite });
                                return;
                            }

                            if ($scope.chkCCDollarPercent === "P") {
                                if ((Ratetxtbox.value() === "" || Ratetxtbox.value() === null) && (Unittxtbox.value() === "" || Unittxtbox.value() === null)) {
                                    $scope.IsError = true;
                                    lstComplianceCodes = lstComplianceCodes.filter(function (el) {
                                        return el.Code.toUpperCase() != addedCCcode[0].ComplianceCd.toUpperCase()
                                    });
                                    $scope.ComplianceCodesInfo = lstComplianceCodes;
                                    showLssNotification("", $scope.Labels.CCPercentRequired, 'warning');
                                    //bootbox.alert({ message: $scope.Labels.CCPercentRequired, title: $scope.Labels.LegalSolutionsSuite });
                                    return;
                                }

                            }

                            if ($scope.chkCCDollarPercent === "D") {
                                if ((Ratetxtbox.value() === "" || Ratetxtbox.value() === null) || (Unittxtbox.value() === "" || Unittxtbox.value() === null)) {

                                    if (addedCCcode.length > 0) {
                                        Ratetxtbox.value(addedCCcode[0].MaxRate);
                                        Unittxtbox.value(addedCCcode[0].MaxUnits);
                                    }
                                    else {
                                        $scope.IsError = true;
                                        lstComplianceCodes = lstComplianceCodes.filter(function (el) {
                                            return el.Code.toUpperCase() != addedCCcode[0].ComplianceCd.toUpperCase()
                                        });
                                        $scope.ComplianceCodesInfo = lstComplianceCodes;
                                        showLssNotification("", $scope.Labels.CCDollarRequired, 'warning');
                                        //bootbox.alert({ message: $scope.Labels.CCDollarRequired, title: $scope.Labels.LegalSolutionsSuite });
                                        return;
                                    }
                                }
                            }

                            if ($scope.chkCCApplyRemove == "A")
                                lstAppliedCompCodes.push(addedCCcode[0].ComplianceCd);
                        }
                    }
                }
            }

            if ($scope.CompCodeVal === undefined || $scope.CompCodeVal === null || $scope.CompCodeVal === "") {
                // bootbox.alert({ message: $scope.Labels.NOCCAdd, title: $scope.Labels.LegalSolutionsSuite });              
                if (FromButtonClick)
                    showLssNotification("", $scope.Labels.NOCCAdd, 'warning');
                return;
            }

            if (FromButtonClick || FromGlobalButton) {
                $scope.chkCCApplyRemove = "A";
                $scope.chkCCDollarPercent = "D";
                Ratetxtbox.value("");
                Unittxtbox.value("");
                $scope.CompCodeVal = "";
                $scope.CompCodeDesc = "";
                $scope.ComplianceCodesInfo = lstComplianceCodes;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }
    }

    $.ajax({
        url: getTrackCodeAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            invoiceIds: _selectedInvoiceIds[0]
        },
        dataType: "json",
        success: function (result) {
            $scope.TraceCodeList = result;// get all trackcode in page load.
        }
    });

    function checkTrackCode(inputData) {
        var boolTrackCode = false;
        if ($scope.TraceCodeList != null && $scope.TraceCodeList.length > 0) {
            angular.forEach($scope.TraceCodeList, function (value, key) {
                if (inputData == value.TrackCd) {
                    $scope.TrackCodeVal = value.TrackCd
                    $scope.TrackCodeDesc = value.TrackCdDesc
                    boolTrackCode = true;
                }
            });
        }
        return boolTrackCode;
    }

    $scope.AddTrackCode = function (FromButtonClick, FromGlobalButton) {
        if (($scope.TrackCodeVal === undefined || $scope.TrackCodeVal === null || $scope.TrackCodeVal === "") && FromButtonClick) {
            showLssNotification("", $scope.Labels.NOTRKCodeAdd, 'warning');
            //bootbox.alert({ message: $scope.Labels.NOTRKCodeAdd, title: $scope.Labels.LegalSolutionsSuite });
            return;
        }

        if ($scope.TrackCodeVal !== undefined && $scope.TrackCodeVal !== null && $scope.TrackCodeVal !== "") {
            if (checkTrackCode($scope.TrackCodeVal)) { //check if entered track code exist in track code list.

                lstTrackCodes.push({ Action: $scope.chkTrkApplyRemove == "A" ? "I" : "D", Code: $scope.TrackCodeVal, Desc: $scope.TrackCodeDesc });
                if ($scope.chkTrkApplyRemove == "A")
                    lstAppliedTrackCodes.push($scope.TrackCodeVal);
            } else {
                $scope.IsError = true;
                $("#txtTrackCode").select();
                showLssNotification('Error', 'Invalid Track Code', $scope.Labels.LegalSolutionsSuite);
                return;
                // bootbox.alert({ message: $scope.Labels.invalidTc, title: $scope.Labels.LegalSolutionsSuite });

            }
        }

        if (FromButtonClick || FromGlobalButton) {
            $scope.TrackCodeVal = "";
            $scope.TrackCodeDesc = "";
            $scope.chkTrkApplyRemove = "A";
            $scope.TrackCodesInfo = lstTrackCodes;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }
    }

    $scope.LoadTrackCodes = function ($event) {

        $event.preventDefault();
        $scope.TrackCodeVal = "";
        if ($scope.chkTrkApplyRemove == "R")
            localStorageService.add("AppliedTrkCodeAry", []);
        else
            localStorageService.add("AppliedTrkCodeAry", lstAppliedTrackCodes);
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/LoadTrackCodeScreen/" + "GlobalUpdate," + _selectedInvoiceIds[0] + "," + 0;
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/TrackCode.html?POPUP=true";
        var Params = {
            'LineItems': 'GlobalUpdate',
            'InvId': _selectedInvoiceIds[0],
            'MatId': 0
        }
        commonLssService.setPopupParameters(Params);
        commonLssService.showInModalWindow($("#dialogTrackCode1"), $scope.dialogTrackCode1, $scope.Labels.GlobalTrkCdTitle, _url, $(window).width() - 640 + "px", $(window).height() - 58 + "px", null, $scope.TrackCodeClose);
    }

    $scope.TrackCodeClose = function () {

        $scope.TrackCodeVal = "";
        lstSelectedTrackCode = localStorageService.get("SelectedTrkCodes");
        if (lstSelectedTrackCode != null && lstSelectedTrackCode.length == 1) {
            $scope.TrackCodeVal = lstSelectedTrackCode[0].TrackCd;
            $scope.TrackCodeDesc = lstSelectedTrackCode[0].TrackCdDesc;
        }

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        //if ($("#dialogTrackCode1") !== undefined && $("#dialogTrackCode1").data("kendoWindow")) {
        //    var dialog = $("#dialogTrackCode1").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialogTrackCode1'></div>").insertAfter("#dialog1");
        //}
    }

    $scope.LoadComplianceCodes = function ($event) {
        $event.preventDefault();
        if ($scope.chkCCApplyRemove == "R")
            localStorageService.add("AppliedCompCodeAry", []);
        else
            localStorageService.add("AppliedCompCodeAry", lstAppliedCompCodes);

        var params = { 'InvId': _selectedInvoiceIds[0], 'ParentScreen': 'GlobalUpdate' };
        commonLssService.setPopupParameters(params);
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/ComplianceCodePopup/" + _selectedInvoiceIds[0] + ",GlobalUpdate";
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/ComplianceCode.html?popup=true";
        //showInModalWindow($("#dialogCompCode1"), $scope.Labels.GlobalCompCdTitle, _url, $(window).width() - 600 + "px", $(window).height() - 170 + "px", null, $scope.CompCodeClose);
        commonLssService.showInModalWindow($("#dialogCompCode1"), $scope.dialogCompCode1, $scope.Labels.GlobalCompCdTitle, _url, $(window).width() - 600 + "px", $(window).height() - 67 + "px", null, $scope.CompCodeClose);
    }

    $scope.CompCodeClose = function () {
        var lstSelectedCompCode = localStorageService.get("SelectedCompCodes");
        if (lstSelectedCompCode != null && lstSelectedCompCode.length > 0) {
            var codes = "";
            for (var i = 0; i < lstSelectedCompCode.length; i++) {
                if (i === 0) {
                    codes = lstSelectedCompCode[i].ComplianceCd;
                    if ($scope.chkCCApplyRemove === "A") {
                        if ($scope.chkCCDollarPercent === "D") {
                            if (lstSelectedCompCode[i].MaxRate == "N/A") {
                                Ratetxtbox.value();
                            }
                            else {
                                Ratetxtbox.value(lstSelectedCompCode[i].MaxRate);
                            }

                            if (lstSelectedCompCode[i].MaxUnits == "N/A") {
                                Unittxtbox.value();
                            }
                            else {
                                Unittxtbox.value(lstSelectedCompCode[i].MaxUnits);
                            }
                        }
                    }
                    $scope.CompCodeDesc = lstSelectedCompCode[i].ComplianceDesc;
                    $scope.CompCodeType = lstSelectedCompCode[i].LineItemType;
                    $scope.CCMaxRate = lstSelectedCompCode[i].MaxRate;
                    $scope.CCMaxUnits = lstSelectedCompCode[i].MaxUnits;
                    $scope.CCReductionType = lstSelectedCompCode[i].RedTypeCD;
                }
                else { codes = codes + "," + lstSelectedCompCode[i].ComplianceCd; }
            }

            var filteredCodes = [];
            var allCodes = codes.split(',');

            if (allCodes != null && allCodes.length > 0) {

                for (var i = 0; i < allCodes.length; i++) {
                    var matchingItems = null;
                    matchingItems = filteredCodes.filter(function (element) {
                        return element == allCodes[i]
                    });

                    if (matchingItems.length == 0) {
                        filteredCodes.push(allCodes[i]);
                    }
                }
            }

            if (filteredCodes != null && filteredCodes.length > 0) {
                $scope.CompCodeVal = "";
                if (filteredCodes.length == 1)
                    $scope.CompCodeVal = filteredCodes[0];
                else {
                    for (var i = 0; i < filteredCodes.length; i++) {
                        if (i == 0)
                            $scope.CompCodeVal = filteredCodes[i];
                        else
                            $scope.CompCodeVal = $scope.CompCodeVal + "," + filteredCodes[i];
                    }
                }
            }

        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.LoadNCCodes = function ($event) {
        $event.preventDefault();

        var params = { "CommentType": "NL" }
        commonLssService.setPopupParameters(params);

        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NoticeLetter.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogNotice"), $scope.dialogNotice, $scope.Labels.GlobalNotLetTitle, _url, $(window).width() - 130 + "px", $(window).height() - 100 + "px", null, $scope.NLClose);
    }

    $scope.NLClose = function () {
        $scope.NLComments = localStorageService.get("NoticeLetterComment");
        if ($("#dialogNotice") !== undefined && $("#dialogNotice").data("kendoWindow")) {
            var divNotice = $("#dialogNotice").data("kendoWindow");
            divNotice.content("");
        }
        //if ($("#dialogNotice") !== undefined && $("#dialogNotice").data("kendoWindow")) {
        //    var dialog = $("#dialogNotice").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialogNotice'></div>").insertAfter("#dialog1");
        //}
    }

    $scope.FlatAmntReduction = function ($event) {
        $event.preventDefault();
        if (_selectedInvoiceIds.length > 1) {
            //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/LoadSingleInvoiceSelectionScreen/POPUP";
            var _url = returnAppUrl(true) + "/views/invoice/invoicephaseslineitems/singleinvoiceselection.html?popup=true";
            //showInModalWindow($("#dlgInvSingle"), $scope.Labels.GlobalInvSelTitle, _url, $(window).width() - 850 + "px", $(window).height() - 450 + "px", null, $scope.InvoiceSelectionClose);
            commonLssService.showInModalWindow($("#dlgInvSingle"), $scope.dlgInvSingle, $scope.Labels.GlobalInvSelTitle, _url, $(window).width() - 850 + "px", $(window).height() - 450 + "px", null, $scope.InvoiceSelectionClose);
        }
        else {
            var params = { "selectedInvoiceId": _selectedInvoiceIds[0] }
            commonLssService.setPopupParameters(params);
            //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/LoadFlatAmntreductionScreen/" + _selectedInvoiceIds[0];
            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/FlatAmountReduction.html?POPUP=true";
            commonLssService.showInModalWindow($("#dlgFlatAmntReduction"), $scope.dlgFlatAmntReduction, $scope.Labels.GlobalFlatRedTitle, _url, $(window).width() - 255 + "px", $(window).height() - 51 + "px", null, $scope.FlatReductionClose);
        }
    }

    $scope.InvoiceSelectionClose = function () {
        if (localStorageService.get("selInvOKClicked") == "true") {
            //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/LoadFlatAmntreductionScreen/" + localStorageService.get("selectedinvoice");
            //if ($("#dlgInvSingle") !== undefined && $("#dlgInvSingle").data("kendoWindow")) {
            //    var dialog = $("#dlgInvSingle").data("kendoWindow");
            //    dialog.destroy();
            //    $("<div id='dlgInvSingle'></div>").insertAfter("#dialog1");
            //}

            var params = { "selectedInvoiceId": localStorageService.get("selectedinvoice") }
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/FlatAmountReduction.html?POPUP=true";
            commonLssService.showInModalWindow($("#dlgFlatAmntReduction"), $scope.dlgFlatAmntReduction, $scope.Labels.GlobalFlatRedTitle, _url, $(window).width() - 255 + "px", $(window).height() - 140 + "px", null, $scope.FlatReductionClose);
        }
    }

    $scope.FlatReductionClose = function () {
        if (localStorageService.get("FlatReductionAmntInfo") !== null) {
            $scope.FeeReductionVal = localStorageService.get("FlatReductionAmntInfo").FeeReductionAmnt;
            $scope.FeeReductionReason = localStorageService.get("FlatReductionAmntInfo").FeeReductionReason;
            $scope.ExpReductionVal = localStorageService.get("FlatReductionAmntInfo").ExpenseReductionAmnt;
            $scope.ExpReductionReason = localStorageService.get("FlatReductionAmntInfo").ExpenseReductionReason;
            $scope.FeeExpInvoiceId = localStorageService.get("FlatReductionAmntInfo").InvoiceId;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }
        //$("#dialogNotice").data("kendoWindow").destroy();
        //if ($("#dlgFlatAmntReduction") !== undefined && $("#dlgFlatAmntReduction").data("kendoWindow")) {
        //    var dialog = $("#dlgFlatAmntReduction").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dlgFlatAmntReduction'></div>").insertAfter("#dialog1");
        //}

    }

}]);
