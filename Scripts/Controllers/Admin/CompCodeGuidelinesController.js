lssMvcApp.controllerProvider.register("CompCodeGuidelinesCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();
    commonLssService.setTitle("ComplianceCode Details");

    $scope.Labels = commonLssService.getCurrentLabels();
    profileData = localStorageService.get("userProfileData");
    $scope.ShowHeader = true;
    $scope.ShowTitle = true;
    $scope.ShowDelete = false;
    var CCGLObject = '';
    CCGLObject = '{"LINE_ITEM_TYPE_CD":"","COMPLIANCE_CD":"","DIVISION_ID":0,"DIVISION":"","DIVISION_OFFICE_ID":0,';
    CCGLObject = CCGLObject + '"DIVISION_OFFICE":"","FIRM_ID":0,"LAW_FIRM":"","FIRM_OFFICE_ID":0,"LAW_FIRM_OFFICE":"",';
    CCGLObject = CCGLObject + '"MATTER_ID":0,"MATTER_NAME":"","EFFECTIVE_DT":"","EXPIRATION_DT":"","COMPLIANCE_DESC":"",';
    CCGLObject = CCGLObject + '"GUIDELINE_URL":"","REDUCTION_TYPE_CD":"","REDUCTION_TYPE_DESC":"","PROTOCOL_INSTRUCTIONS":"",';
    CCGLObject = CCGLObject + '"PROTOCOL_URL":"","USE_MAX_RATE_IND":"","MAXIMUM_RATE":"","USE_MAX_UNITS_IND":"",';
    CCGLObject = CCGLObject + '"MAXIMUM_UNITS":"","EXCLUDED_IND":"","COMPLIANCE_ID":-1,"PRE_CODED_ONLY_IND":"",';
    CCGLObject = CCGLObject + '"EXECUTE_PRE_CODED_IND":"","CORRECT_PRE_CODED_IND":"","SUBMIT_PRE_CODED_IND":"","CODE_PRE_CODED_IND":"",';
    CCGLObject = CCGLObject + '"status_cd":"","TIMEKEEPER_CATEGORY_CD":"","TIMEKEEPER_CATEGORY_DESC":"","panel_only_ind":"",';
    CCGLObject = CCGLObject + '"CURRENCY_CD":"","CULTURE_NAME":"","AI_CODED_IND":"N","AI_CC_PREDICTION":0}';

    $scope.CCGuidelineData = JSON.parse(CCGLObject);

    var dsUseMaxRate = [{ text: 'Yes', value: 'Y' },
                { text: 'No', value: 'N' }];

    var dsUseMaxUnits = [{ text: 'Yes', value: 'Y' },
                { text: 'No', value: 'N' }];

    var dsPanelOnly = [{ text: 'Yes', value: 'Y' },
                { text: 'No', value: 'N' }];

    var SelectedCompCodeData = localStorageService.get("SelectedCompCodeData");
    $scope.Mode = localStorageService.get("CompCodeAction");

    $("#txtMatterId").keypress(function (e) {
        if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
            $("#errmsg").html("Digits Only").show().fadeOut("slow");
            return false;
        }
    });

    $("#txtMaxRate").keypress(function (e) {
        if (e.which == 46) {
            var inputValue = $("#txtMaxRate").val()
            if (inputValue.indexOf('.') < 1) {
                return true;
            }
            return false;
        }
        if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
            return false;
        }
        return true;
    });

    $("#txtMaxUnits").keypress(function (e) {
        if (e.which == 46) {
            var inputValue = $("#txtMaxUnits").val()
            if (inputValue.indexOf('.') < 1) {
                return true;
            }
            return false;
        }
        if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
            return false;
        }
        return true;
    });

    $("#txtAIccPrediction").keypress(function (e) {
        if (e.which == 46) {
            var inputValue = $("#txtAIccPrediction").val()
            if (inputValue.indexOf('.') < 1) {
                return true;
            }
            return false;
        }
        if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
            return false;
        }
        return true;
    });

    if ($scope.CCGuidelineData.PRE_CODED_ONLY_IND == 'Y')
        $('#chkABR').get(0).checked = true;
    if ($scope.CCGuidelineData.CORRECT_PRE_CODED_IND == 'Y')
        $('#chkCorrectABR').get(0).checked = true;
    if ($scope.CCGuidelineData.EXCLUDED_IND == 'Y')
        $('#chkExclude').get(0).checked = true;
    if ($scope.CCGuidelineData.EXECUTE_PRE_CODED_IND == 'Y')
        $('#chkExecuteABR').get(0).checked = true;
    if ($scope.CCGuidelineData.SUBMIT_PRE_CODED_IND == 'Y')
        $('#chkSubmitAsIs').get(0).checked = true;
    if ($scope.CCGuidelineData.CODE_PRE_CODED_IND == 'Y')
        $('#chkManualCoding').get(0).checked = true;
    if ($scope.CCGuidelineData.AI_CODED_IND == 'Y')
        $('#chkAICodedInd').get(0).checked = true;

    $('#chkExclude').click(function () {
        if ($('#chkExclude').get(0).checked == true) {
            $('#chkABR').get(0).checked = false;
            $('#chkExecuteABR').get(0).checked = false;
            $('#chkCorrectABR').get(0).checked = false;
            $('#chkSubmitAsIs').get(0).checked = false;
            $('#chkManualCoding').get(0).checked = false

            $('#chkABR').attr('disabled', true);
            $('#chkExecuteABR').attr('disabled', true);
            $('#chkCorrectABR').attr('disabled', true);
            $('#chkSubmitAsIs').attr('disabled', true);
            $('#chkManualCoding').attr('disabled', true);
        }
        else {
            $('#chkABR').attr('disabled', false);
            $('#chkExecuteABR').attr('disabled', false);
        }
    });

    $('#chkExecuteABR').click(function () {
        if ($('#chkExecuteABR').get(0).checked == true) {
            $('#chkCorrectABR').attr('disabled', false);
            $('#chkManualCoding').attr('disabled', false);
        }
        else {
            $('#chkCorrectABR').get(0).checked = false;
            $('#chkManualCoding').get(0).checked = false;

            $('#chkCorrectABR').attr('disabled', true);
            $('#chkManualCoding').attr('disabled', true);
        }
    });

    $('#chkCorrectABR').click(function () {
        if ($('#chkCorrectABR').get(0).checked == true)
            $('#chkSubmitAsIs').attr('disabled', false);
        else
            $('#chkSubmitAsIs').attr('disabled', true);
    });

    $scope.OnChangeLOB = function () {
        var cboLOBx = $('#cboLOB').data("kendoComboBox");
        var currentLOBx = cboLOBx.value();

        if (currentLOBx !== null && currentLOBx !== "" && currentLOBx !== "0") {
            bootbox.dialog({
                message: "You have selected LOB level guideline. For this Division, Division Office, Law Firm, Law Firm Office and Matter ID will be reset to All. Do you want to continue?",
                title: "Assure Legal",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            document.getElementById('txtMatterId').value = "0";
                            document.getElementById('txtMatterId').setAttribute('disabled', 'disabled');
                            document.getElementById('txtMatterId').setAttribute('class', 'form-control k-textbox');

                            $('#cboDivision').data("kendoComboBox").value("");
                            $('#cboOffice').data("kendoComboBox").value("");
                            $('#cboLawFirm').data("kendoComboBox").value("");
                            $('#cboLawFirmOffice').data("kendoComboBox").value("");

                            $scope.CCGuidelineData.DIVISION_ID = 0;
                            $scope.CCGuidelineData.DIVISION_OFFICE_ID = 0;
                            $scope.CCGuidelineData.FIRM_ID = 0;
                            $scope.CCGuidelineData.FIRM_OFFICE_ID = 0;

                            document.getElementById('cboDivision').setAttribute('disabled', 'disabled');
                            document.getElementById('cboOffice').setAttribute('disabled', 'disabled');
                            document.getElementById('cboLawFirm').setAttribute('disabled', 'disabled');
                            document.getElementById('cboLawFirmOffice').setAttribute('disabled', 'disabled');
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            $('#cboLOB').data("kendoComboBox").value("");
                        }
                    }
                }
            });
        }
        else {
            document.getElementById('txtMatterId').removeAttribute('disabled');
            document.getElementById('txtMatterId').setAttribute('class', 'form-control k-textbox');
            document.getElementById('cboDivision').removeAttribute('disabled');
            document.getElementById('cboOffice').removeAttribute('disabled');
            document.getElementById('cboLawFirm').removeAttribute('disabled');
            document.getElementById('cboLawFirmOffice').removeAttribute('disabled');
            if ($scope.CCGuidelineData.AI_CODED_IND == 'Y')
                $('#chkAICodedInd').get(0).checked = true;
            if ($scope.CCGuidelineData.DIVISION_ID === 0)
                $scope.CCGuidelineData.DIVISION_ID = null;
            if ($scope.CCGuidelineData.DIVISION_OFFICE_ID === 0)
                $scope.CCGuidelineData.DIVISION_OFFICE_ID = null;
            if ($scope.CCGuidelineData.FIRM_OFFICE_ID === 0)
                $scope.CCGuidelineData.FIRM_OFFICE_ID = null;
            if ($scope.CCGuidelineData.FIRM_ID === 0)
                $scope.CCGuidelineData.FIRM_ID = null;
            if ($scope.CCGuidelineData.LOBCode === "0")
                $scope.CCGuidelineData.LOBCode = null;
        }
    }

    $scope.DivisionOnChange = function () {
        var DivComboBox = $('#cboDivision').data("kendoComboBox");
        var divisionID = DivComboBox.value();
        if (divisionID === 0 || isNaN(parseInt(divisionID))) {
            $('#cboOffice').data("kendoComboBox").setDataSource();
            $('#cboOffice').data("kendoComboBox").dataSource.add({
                Office: "Must Select Division First", OfficeID: "0"
            });
            $('#cboOffice').data("kendoComboBox").select(0);
        }
        else {
            var dataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: GetDivisionOfficeListsAPI,
                            dataType: "json",
                            data: {
                                DivisionId: divisionID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                options.success(result);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
            });
            $('#cboOffice').data("kendoComboBox").setDataSource(dataSource);
            $('#cboOffice').data("kendoComboBox").refresh();
            $('#cboOffice').data("kendoComboBox").value("");
        }
    }

    $scope.LawFirmOnChange = function () {
        var LawfirmComboBox = $('#cboLawFirm').data("kendoComboBox");
        var companyID = LawfirmComboBox.value();
        if (companyID === 0 || isNaN(parseInt(companyID))) {
            $('#cboLawFirmOffice').data("kendoComboBox").setDataSource();
            $('#cboLawFirmOffice').data("kendoComboBox").dataSource.add({
                Office: "Must Select Law Firm First", OfficeID: "0"
            });
            $('#cboLawFirmOffice').data("kendoComboBox").select(0);
        }
        else {
            var dataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: GetLawFirmOfficeLists,
                            dataType: "json",
                            data: {
                                LawFirmId: companyID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                options.success(result);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
            });
            $('#cboLawFirmOffice').data("kendoComboBox").setDataSource(dataSource);
            $('#cboLawFirmOffice').data("kendoComboBox").refresh();
            $('#cboLawFirmOffice').data("kendoComboBox").value("");
        }
    }

    LoadCompCodeScreen();

    function LoadCompCodeScreen() {
        if ($scope.Mode == "U") {
            $scope.ShowHeader = false;
            $scope.ShowTitle = false;
            $scope.ShowDelete = true;
        }

        GetLOBs();
        FetchScreendata();
    }

    function GetLOBs() {
        $.ajax({
            url: getLOBDivisionAPI,
            dataType: "json",
            data: {
                iEnvid: localStorageService.get("userProfileData").EnvId,
                iMatterId: -1,
                iDivision: -1
            },
            async: false,
            cache: false,
            success: function (result) {
                $scope.lobDataSource = result;
            },
            error: function (result) {
            }
        });
    }

    function FetchScreendata() {
        $.ajax({
            url: GetCompCodeGuilineDetailsAPI,
            dataType: "json",
            data: {
                DivisionID: SelectedCompCodeData.DIVISION_ID,
                LawFirmId: SelectedCompCodeData.FIRM_ID,
                ComplianceCodeID: SelectedCompCodeData.COMPLIANCE_ID,
                Mode: $scope.Mode
            },
            async: false,
            cache: false,
            success: function (result) {
                $scope.CCGuidelineData = result;
                FillCompCodeGLPage(result.CCSupportData);

                if ($scope.CCGuidelineData.AI_CODED_IND == 'Y')
                    $('#chkAICodedInd').get(0).checked = true;
                if ($scope.CCGuidelineData.DIVISION_ID === 0)
                    $scope.CCGuidelineData.DIVISION_ID = null;
                if ($scope.CCGuidelineData.DIVISION_OFFICE_ID === 0)
                    $scope.CCGuidelineData.DIVISION_OFFICE_ID = null;
                if ($scope.CCGuidelineData.FIRM_OFFICE_ID === 0)
                    $scope.CCGuidelineData.FIRM_OFFICE_ID = null;
                if ($scope.CCGuidelineData.FIRM_ID === 0)
                    $scope.CCGuidelineData.FIRM_ID = null;
                if ($scope.CCGuidelineData.LOBCode === "0")
                    $scope.CCGuidelineData.LOBCode = null;

                if ($scope.Mode == "I") {
                    $scope.CCGuidelineData.COMPLIANCE_CD = SelectedCompCodeData.COMPLIANCE_CD;
                    $scope.CCGuidelineData.EFFECTIVE_DT = kendo.toString(new Date(), "MM/dd/yyyy");
                    $scope.CCGuidelineData.EXPIRATION_DT = kendo.toString(new Date(2049, 11, 31), "MM/dd/yyyy");
                    $scope.CCGuidelineData.MAXIMUM_RATE = 0.0000;
                    $scope.CCGuidelineData.MAXIMUM_UNITS = 0;
                    $scope.CCGuidelineData.USE_MAX_RATE_IND = 'Y';
                    $scope.CCGuidelineData.USE_MAX_UNITS_IND = 'Y';
                    $scope.CCGuidelineData.REDUCTION_TYPE_CD = $scope.dsReductionType[0].ReductionTypeCD;
                }

                if ($scope.Mode == "U" && $scope.CCGuidelineData.LOBCode !==  null && $scope.CCGuidelineData.LOBCode !== "0") {
                    document.getElementById('cboDivision').setAttribute('disabled', 'disabled');
                    document.getElementById('cboOffice').setAttribute('disabled', 'disabled');
                    document.getElementById('cboLawFirm').setAttribute('disabled', 'disabled');
                    document.getElementById('cboLawFirmOffice').setAttribute('disabled', 'disabled');
                    document.getElementById('txtMatterId').setAttribute('disabled', 'disabled');
                    document.getElementById('txtMatterId').setAttribute('class', 'form-control k-textbox');
                }
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    function FillCompCodeGLPage(SupportData) {
        $scope.dsDivision = SupportData.lstDivisions;
        $scope.dsOffice = SupportData.lstDivOffices;
        $scope.dsLawFirms = SupportData.lstLawfirms;
        $scope.dsLawFirmsOffice = SupportData.lstLFOffices;
        $scope.dsTimekeeperCategory = SupportData.lstTimeKeepers;
        $scope.dsReductionType = SupportData.lstReductionTypes;
    }

    $("#cboUseMaxRate").kendoComboBox({
        dataSource: dsUseMaxRate,
        dataTextField: "text",
        dataValueField: "value",
        change: function () {
            fnMaxRateTextBox(String($("#cboUseMaxRate").data("kendoComboBox").value()));
        }
    });
    var comboMRSelect = $('#cboUseMaxRate').data("kendoComboBox");
    comboMRSelect.value($scope.CCGuidelineData.USE_MAX_RATE_IND);
    fnMaxRateTextBox($scope.CCGuidelineData.USE_MAX_RATE_IND);
    function fnMaxRateTextBox(MaxRateIndVal) {
        if (MaxRateIndVal === "N") {
            document.getElementById('txtMaxRate').setAttribute('disabled', 'disabled');
            document.getElementById('txtMaxRate').setAttribute('class', 'form-control k-textbox');
        }
        else {
            document.getElementById('txtMaxRate').removeAttribute('disabled');
        }
    }

    $("#cboUseMaxUnits").kendoComboBox({
        dataSource: dsUseMaxUnits,
        dataTextField: "text",
        dataValueField: "value",
        change: function () {
            fnMaxUnitsTextBox(String($("#cboUseMaxUnits").data("kendoComboBox").value()));
        }
    }); 
    var comboMUSelect = $('#cboUseMaxUnits').data("kendoComboBox");
    comboMUSelect.value($scope.CCGuidelineData.USE_MAX_UNITS_IND);
    fnMaxUnitsTextBox($scope.CCGuidelineData.USE_MAX_UNITS_IND);
    function fnMaxUnitsTextBox(MaxUnitsIndVal) {
     
        if (MaxUnitsIndVal === "N") {
            document.getElementById('txtMaxUnits').value = "0";
            document.getElementById('txtMaxUnits').setAttribute('disabled', 'disabled');
            document.getElementById('txtMaxUnits').setAttribute('class', 'form-control k-textbox');
        }
        else {
            document.getElementById('txtMaxUnits').removeAttribute('disabled');
        }
    }

    $("#cboPanelOnly").kendoComboBox({
        dataSource: dsPanelOnly,
        dataTextField: "text",
        dataValueField: "value"
    });

    var comboPOSelect = $('#cboPanelOnly').data("kendoComboBox");
    comboPOSelect.value($scope.CCGuidelineData.panel_only_ind);

    if ($scope.CCGuidelineData.PRE_CODED_ONLY_IND == 'Y')
        $('#chkABR').get(0).checked = true;
    if ($scope.CCGuidelineData.CORRECT_PRE_CODED_IND == 'Y')
        $('#chkCorrectABR').get(0).checked = true;
    if ($scope.CCGuidelineData.EXCLUDED_IND == 'Y')
        $('#chkExclude').get(0).checked = true;
    if ($scope.CCGuidelineData.EXECUTE_PRE_CODED_IND == 'Y')
        $('#chkExecuteABR').get(0).checked = true;
    if ($scope.CCGuidelineData.SUBMIT_PRE_CODED_IND == 'Y')
        $('#chkSubmitAsIs').get(0).checked = true;
    if ($scope.CCGuidelineData.CODE_PRE_CODED_IND == 'Y')
        $('#chkManualCoding').get(0).checked = true;

    $scope.SaveCompCodeGuideline = function (e) {
        var comboPOSelect = $('#cboPanelOnly').data("kendoComboBox");
        $scope.CCGuidelineData.panel_only_ind = comboPOSelect.value();

        var comboMRSelect = $('#cboUseMaxRate').data("kendoComboBox");
        $scope.CCGuidelineData.USE_MAX_RATE_IND = comboMRSelect.value();

        var comboMUSelect = $('#cboUseMaxUnits').data("kendoComboBox");
        $scope.CCGuidelineData.USE_MAX_UNITS_IND = comboMUSelect.value();

        if ($('#chkABR').get(0).checked == false)
            $scope.CCGuidelineData.PRE_CODED_ONLY_IND = 'N';
        else
            $scope.CCGuidelineData.PRE_CODED_ONLY_IND = 'Y';
        if ($('#chkCorrectABR').get(0).checked == false)
            $scope.CCGuidelineData.CORRECT_PRE_CODED_IND = 'N';
        else
            $scope.CCGuidelineData.CORRECT_PRE_CODED_IND = 'Y';
        if ($('#chkExclude').get(0).checked == false)
            $scope.CCGuidelineData.EXCLUDED_IND = 'N';
        else
            $scope.CCGuidelineData.EXCLUDED_IND = 'Y';
        if ($('#chkExecuteABR').get(0).checked == false)
            $scope.CCGuidelineData.EXECUTE_PRE_CODED_IND = 'N';
        else
            $scope.CCGuidelineData.EXECUTE_PRE_CODED_IND = 'Y';
        if ($('#chkSubmitAsIs').get(0).checked == false)
            $scope.CCGuidelineData.SUBMIT_PRE_CODED_IND = 'N';
        else
            $scope.CCGuidelineData.SUBMIT_PRE_CODED_IND = 'Y';
        if ($('#chkManualCoding').get(0).checked == false)
            $scope.CCGuidelineData.CODE_PRE_CODED_IND = 'N';
        else
            $scope.CCGuidelineData.CODE_PRE_CODED_IND = 'Y';

        if ($scope.CCGuidelineData.DIVISION_OFFICE_ID === "" || $scope.CCGuidelineData.DIVISION_OFFICE_ID === null)
            $scope.CCGuidelineData.DIVISION_OFFICE_ID = 0;

        if ($scope.CCGuidelineData.LOBCode === "" || $scope.CCGuidelineData.LOBCode === null)
            $scope.CCGuidelineData.LOBCode = 0;

        if ($scope.CCGuidelineData.DIVISION_ID === "" || $scope.CCGuidelineData.DIVISION_ID === null)
            $scope.CCGuidelineData.DIVISION_ID = 0;

        if ($scope.CCGuidelineData.FIRM_ID === "" || $scope.CCGuidelineData.FIRM_ID === null)
            $scope.CCGuidelineData.FIRM_ID = 0;

        if ($scope.CCGuidelineData.FIRM_OFFICE_ID === "" || $scope.CCGuidelineData.FIRM_OFFICE_ID === null)
            $scope.CCGuidelineData.FIRM_OFFICE_ID = 0;

        if ($('#chkAICodedInd').get(0).checked == false)
            $scope.CCGuidelineData.AI_CODED_IND = 'N';
        else
            $scope.CCGuidelineData.AI_CODED_IND = 'Y';

        if ($scope.CCGuidelineData.AI_CC_PREDICTION == "") {
            $scope.CCGuidelineData.AI_CC_PREDICTION = 0;
        }

        $scope.CCGuidelineData.CCSupportData = null;
        e.preventDefault();
        $.ajax({
            url: SaveCompCodeGuidelineAPI,
            dataType: "json",
            data: {
                Mode: $scope.Mode,
                CompCodeGuidelineDetails: JSON.stringify($scope.CCGuidelineData)
            },
            async: false,
            cache: false,
            success: function (result) {
                if ($scope.Mode == "I") {
                    if (result === 0)
                        bootbox.alert({
                            message: $scope.Labels.MsgCCGMsgExists, title: $scope.Labels.LegalSolutionsSuite
                        });
                    else if (result === 2)
                        bootbox.alert({
                            message: $scope.Labels.MatterIdMsg, title: $scope.Labels.LegalSolutionsSuite
                        });
                    else if (result === 3)
                        bootbox.alert({
                            message: $scope.Labels.DivisionMg, title: $scope.Labels.LegalSolutionsSuite
                        });
                    else if (result === 4)
                        bootbox.alert({
                            message: $scope.Labels.DivisionOfficeMsg, title: $scope.Labels.LegalSolutionsSuite
                        });
                    else if (result === 5)
                        bootbox.alert({
                            message: $scope.Labels.LawFirmMsg, title: $scope.Labels.LegalSolutionsSuite
                        });
                    else {
                        bootbox.alert({
                            message: $scope.Labels.SaveMsg, title: $scope.Labels.LegalSolutionsSuite
                        });
                        $(".vwpanel-close").click();
                    }
                }
                else {
                    bootbox.alert({
                        message: $scope.Labels.UpdateMsg, title: $scope.Labels.LegalSolutionsSuite
                    });
                    $(".vwpanel-close").click();
                }
            },
            error: function (result) {
                if (result.responseText.indexOf("UK_COMPLIANCE_GUIDELINES") !== -1 || result.responseText.indexOf("COMPLIANCE_GUIDELINES") !== -1)
                    bootbox.alert({ message: $scope.Labels.MsgCCGMsgExists, title: $scope.Labels.LegalSolutionsSuite });
            }
        });
    }

    setTimeout(function () {
        $('#cboDivision').data("kendoComboBox").focus()
    }, 1000);

    $scope.DeleteCompCodeGuideline = function (e) {
        e.preventDefault();
        bootbox.dialog({
            message: $scope.Labels.DeleteMsg,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: DeleteCompCodeGuidelineAPI,
                            dataType: "json",
                            data: {
                                CompCodeId: $scope.CCGuidelineData.COMPLIANCE_ID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                bootbox.alert({
                                    message: $scope.Labels.DeleteConfMsg, title: $scope.Labels.LegalSolutionsSuite
                                });
                                $(".vwpanel-close").click();
                            },
                            error: function (result) {
                                alert(result);
                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }
        });
    }

    $scope.CancelClick = function (e) {
        $(".vwpanel-close").click();
    };
}]);