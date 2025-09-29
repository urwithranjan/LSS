var profileData = localStorageService.get("userProfileData");
var idx = -1;

lssMvcApp.controllerProvider.register("LitigationScanCtrl", ['$scope', '$controller', '$parse', 'commonLssService', function ($scope, $controller, $parse, commonLssService) {
    updateTokens();
    $scope.completename = localStorageService.get("userProfileData").LastName + "," + localStorageService.get("userProfileData").FirstName;

    $scope.Labels = commonLssService.getCurrentLabels();

    commonLssService.setTitle("Litigation Scan");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmNotes) != 'undefined')
            confirmLeavePage(event, $scope.frmNotes.$dirty, commonLssService.getTarget())
    });
    $("#LitigationScanSection").hide();
    $(".litigation-result-header").hide();
    //$(".divInSuite").css("display", "none");
    $('#templatePreviousPreSuiteInfo').hide();
    $('#templatePreviousInSuiteInfo').hide();
    $("#LitigationScanSection-criteria").hide();
    $scope.Letterformatstate = commonLssService.getLetterFormatState().obj;
    $scope.lssClaimNumber = $scope.Letterformatstate != undefined ? $scope.Letterformatstate.claim_number:'';
    $scope.county = $scope.Letterformatstate != undefined ? $scope.Letterformatstate.county:'';
    $scope.countryData = $scope.Letterformatstate != undefined ? $scope.Letterformatstate.country:'';
    $scope.CountyId = $scope.LitScanCountyidValue;
    $scope.lss_case_name = $scope.Letterformatstate != undefined ? $scope.Letterformatstate.case_name:'';
    $scope.PlaintiffAttorney = $scope.litScanVenuePlaintiff;
    $scope.LSSCasetype = $scope.LitScanCaseTypeText;
    $scope.LitCounty;
    $scope.CaseNumber = $scope.litScanDocketNo;
    //
    $scope.StateValue = $scope.LitScanStateValue;
    $scope.CountyValue1;
    $scope.CountryValue == undefined || $scope.LitScanCountryValue == null ? "USA" : $scope.LitScanCountryValue;
    $scope.CountyValue = $scope.litcount;
    $scope.transactionId = "";
    $scope.uuid = "";
    $scope.lssCountyValue = "";
    $scope.MatterName = localStorageService.get("MatterName");
    $scope.MatterClaimNumber = localStorageService.get("ClaimNumber");
    $scope._old = "";
    $scope.MappingLssCounty = true;
    $scope.EnableSearch = false;
    $scope.EnableSavedSearch = false;
    $("#templatePreviousPreSuiteInfo .k-header").on('click', function () {
        ShowTemplatePreviousPreSuiteInfo();

    })
    $("#templatePreviousInSuiteInfo .k-header").on('click', function () {
        ShowTemplatePreviousInSuiteInfo();
    })

    $.ajax({
        url: SaveCountyPremonitionDataAPI,
        data: {
            iEnvId: profileData.EnvId,
            iEmpId: profileData.EmployeeId,
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
        },
        error: function (result) {

        }
    });

    function BindDropdownList_ddlLitCounty(item, callback) {
        $scope.CountyDataSource = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: GetAllLitigationCountyAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            State: $('#State').data('kendoComboBox').value()
                        },
                        success: function (result) {
                            if ($scope.county != "" || $scope.county != null) {
                                result.forEach(element => {
                                    if (element.county.includes($scope.county)) {
                                        $scope.lssCountyValue = element.prem_court_id;
                                    }
                                });
                            }
                            options.success(result);
                            if ($('#County').data('kendoComboBox').value() !== "" && item !== undefined) {
                                countylit = $('#County').data('kendoComboBox').value();
                                $.ajax({
                                    url: GetLitigationScanCountyAPI,
                                    data: {
                                        envId: profileData.EnvId,
                                        county_id: countylit
                                    },
                                    dataType: "json",
                                    success: function (result1) {
                                        if (countylit == 0) $scope.litcount = item;
                                        else if (result1 !== null && result1.length > 0) $scope.litcount = result1[0].county;

                                        if ($scope.MappingLssCounty == false) {
                                            $('#LitCounty').data('kendoComboBox').select(function (dataItem) {
                                                return dataItem.county === $scope.CountyValue;
                                            });
                                        }
                                        else {
                                            $('#LitCounty').data('kendoComboBox').select(function (dataItem) {
                                                return dataItem.county === $scope.litcount;
                                            });
                                        }
                                    },
                                    error: function (result) {
                                        options.error(result);

                                    }
                                });
                            }
                            //  $scope.EnableSearch = true;
                            var litCountyCombo = $('#LitCounty').data('kendoComboBox');
                            litCountyCombo.input.attr("readonly", true);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        };
    }
    $scope.CategoryDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLitigationScanCaseTypeAPI,
                    data: {
                        envId: profileData.EnvId,
                        caseTypeId: '0'
                    },
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            options.success(result);

                            $("#cmbCategory").data("kendoComboBox").select(function (dataItem) {
                                return dataItem.LSSCaseTypeId === parseInt($scope.LitScanCaseTypeValue);
                            });

                            if ($('#cmbCategory').data("kendoComboBox").text() == 'Other')
                                $('#OtherCaseType').css('display', 'block');
                            else
                                $('#OtherCaseType').css('display', 'none');
                            $('#cmbCategory').data("kendoComboBox").bind('change', $scope.ShowHideOtherCaseType);

                            if ($scope.litScanDocketNo != undefined && $scope.litScanDocketNo != null && $scope.litScanDocketNo != "") {
                                $("#rdInSuite").prop('checked', 'checked').trigger('change');

                            }
                            else {
                                $("#rdPreSuite").prop('checked', 'checked').trigger('change');
                            }

                        }
                        else
                            options.error(null);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    function BindDropdownList_ddlCounty(item, callback) {
        $scope.sourceCounty = new kendo.data.DataSource({
            transport: {
                async: false,
                read: function (options) {
                    $.ajax({
                        url: getMatterCountyAPI,
                        data: {
                            envId: profileData.EnvId,
                            stateCode: $('#State').data('kendoComboBox').value()
                        },
                        dataType: "json",
                        success: function (result) {
                            if (result !== null) {
                                options.success(result);
                                $scope.litcount = '';
                                if ($scope.MappingLssCounty == false) {
                                    $('#County').data('kendoComboBox').select(function (dataItem) {
                                        return dataItem.Name === $scope.lSScount;
                                    });
                                }
                                else {
                                    $('#County').data('kendoComboBox').select(function (dataItem) {
                                        return dataItem.Name === item;
                                    });
                                }
                            }
                            else
                                options.error(null);
                            callback();


                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });
    }

    $scope.AttorneySetup = function () {
        var val = $scope.PlaintiffAttorney;

        if (val.length >= 6) {

            callAttorneyAPI(val);
        }
    }
    function callAttorneyAPI(val) {

        var filterValue = val;

        if ($scope.EnableSearch == true) {


            $("#PlaintiffAttorney").kendoComboBox({
                placeholder: "Search Plaintiff Councel",
                dataTextField: "attorney",
                dataValueField: "attorney",

                // filter: "contains",
                autoBind: false,
                minLength: 6,
                dataSource: {
                    // type: "odata",
                    serverFiltering: true,
                    transport: {
                        read: {
                            url: GetPremonitionAttorney,
                            dataType: "json",
                            data: function (e) {
                                filterValue = $("#PlaintiffAttorney").data("kendoComboBox").input.val();

                                return {
                                    courtId: $scope.litcount,
                                    attorneyName: (filterValue == "") ? val : filterValue,
                                    iEnvId: profileData.EnvId,
                                    iEmpId: profileData.EmployeeId
                                };
                            }
                        }
                    },
                    requestEnd: function (e) {
                        // Check if data is loaded

                        if (e.response && e.response.length > 0) {
                            // Open the dropdown
                            $("#PlaintiffAttorneyTxt").css("display", "none");
                            //$("#PlaintiffAttorney").css("display", "block");
                            $("#PlaintiffAttorney").data("kendoComboBox").open();

                            val = '';
                        }
                    }
                }
            }).attr("class", "dispplayBlock");
        }

        var comboBox = $("#PlaintiffAttorney").data("kendoComboBox");
        comboBox.focus();
        comboBox.value(val);

    }

    function BindDropdownList_ddlState(item, callback) {
        $scope.sourceState = new kendo.data.DataSource({
            transport: {
                async: false,
                read: function (options) {
                    $.ajax({
                        url: getStateDataAPI,
                        data: {
                            iEnvID: profileData.EnvId,
                            sCountryCode: undefined || $scope.LitScanCountryValue == null ? "USAA" : $scope.LitScanCountryValue
                            //sCountryCode: $scope.CountryValue
                        },
                        dataType: "json",
                        success: function (result) {
                            if (result !== null) {
                                options.success(result);
                                //$('#State').data('kendoComboBox').select(function (dataItem) {
                                //    return dataItem.State === item;
                                //});

                                if ($scope.MappingLssCounty == false) {
                                    $('#State').data('kendoComboBox').select(function (dataItem) {
                                        return dataItem.Name === $scope.lSScount;
                                    });
                                }
                                else {
                                    $('#State').data('kendoComboBox').select(function (dataItem) {
                                        return dataItem.State === item;
                                    });
                                }
                                //$('#State').data('kendoComboBox').trigger('change');
                            }
                            else
                                options.error(null);
                            callback();
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });
    }

    $scope.OnCountyChangeEvent = function () {
        $scope.EnableSearch = false;
        $scope.EnableSavedSearch = false;
        $scope.MappingLssCounty = true;
        var selectedValue = $('#LitCounty').data('kendoComboBox').value();
        if (selectedValue != '') {
            //BindDropdownList_ddlLitCounty($scope.LitCounty, function () {
            //    return;
            //});
            $scope.EnableSearch = true;
        }

    }
    $scope.OnStateChangeEvent = function () {
        //
        $scope.EnableSearch = false;
        $scope.EnableSavedSearch = false;
        //    BindDropdownList_ddlCounty($scope.CountyValue1, function () {
        //        return;
        //    });
        if ($('#State').data('kendoComboBox').value() != '') {
            BindDropdownList_ddlLitCounty($scope.LitCounty, function () {
                return;
            });
        }
    }

    function BindDropdownList(stateVal, litcountyval, countyVal, callback) {
        $scope.LitCounty = litcountyval;
        $scope.CountyValue1 = countyVal;
        BindDropdownList_ddlState(stateVal, function () {
            $('#State').data('kendoComboBox').trigger('change');
            $('#County').data('kendoComboBox').trigger('change');
            $('#LitCounty').data('kendoComboBox').trigger('change');
            if ($scope.transactionId != undefined && $scope.transactionId != null && $scope.transactionId != "") {
                $scope.loadLigitigationScanData($scope.CountyValue);
            }
        })
    }

    $scope.clearLigitigationScanData = function () {
        $scope.EnableSearch = false;
        $scope.EnableSavedSearch = false;
        $('#cmbCategory').data("kendoComboBox").value('');
        $('#State').data('kendoComboBox').value('');
        $('#County').data('kendoComboBox').value('');
        $('#LitCounty').data('kendoComboBox').value('');
        //county = null;
        $scope.CaseNumber = undefined;
        $scope.CaseName = undefined;
        $scope.Email = undefined;
        $scope.MatterId = undefined;
        $scope.PlaintiffAttorney = undefined;
        $scope.DefendantAttorney = undefined;
        $scope.JudgeName = undefined;
        $scope.ClaimNumber = undefined;
        $scope.CourtName = undefined;
        $("#LitigationScanSection").hide();
        // $scope.litcount = null;
        $("#PlaintiffAttorneyTxt").css("display", "block");
        //$(".dispplayBlock").css("display", "none");
        $("#PlaintiffAttorney").data("kendoComboBox").wrapper.css("display", "none");

        //$("#PlaintiffAttorney").kendoComboBox()

        $scope.litcount = undefined;

        var comboBox = $("#PlaintiffAttorney").data("kendoComboBox");
        comboBox.value('');
        // callAttorneyAPI('');
        // comboBox.css("display", "none");

        // $("#PlaintiffAttorney").data("kendoComboBox").dataSource = null;
        //$("#LitCounty").data("kendoComboBox").dataSource = null;
        BindDropdownList_ddlLitCounty('', function () {
            return;
        });

        $("#LitCounty").data("kendoComboBox").value('');
        $scope.EnableSearch = false;
        $scope.EnableSavedSearch = false;
    }

    $scope.callSaveSearch = function () {

        //TODO - MOVE SAVED SEARCH URL TO Web.config
        var saveURL = "https://dxc.premonition.ai/dxc/transactionReportView/" + $scope.transactionId + "/" + $scope.uuid;
        window.open(saveURL, '_blank');

    }

    BindDropdownList($scope.LitScanStateValue, $scope.litcount, $scope.LitScanCountyValue);
    $scope.IsDialogOpen = false;
    $scope.loadLigitigationScanData = function (county) {
        var litigationScanType = $("input[name='LitiScanType']:checked").val();
        var caseTypeText = ($('#cmbCategory').data("kendoComboBox").text() == 'Other' ? $('#OtherCaseType').val() : $('#cmbCategory').data("kendoComboBox").text());
        $scope.stateText = $('#State').data('kendoComboBox').text();
        $scope.countyText = county == '' ? $scope.litcount : county;
        var caseNumber = $scope.CaseNumber == undefined || $scope.CaseNumber == null ? "" : $scope.CaseNumber;
        var caseName = $scope.CaseName == undefined || $scope.CaseName == null ? $scope.lss_case_name : $scope.CaseName;
        var emailtext = $scope.Email == undefined || $scope.Email == null ? "" : $scope.Email;
        var matterId = $scope.MatterId == undefined || $scope.MatterId == null ? "0" : $scope.MatterId;
        var plaintiffAttorney = $scope.PlaintiffAttorney == undefined || $scope.PlaintiffAttorney == null ? "" : $scope.PlaintiffAttorney;
        var defendantAttorney = $scope.DefendantAttorney == undefined || $scope.DefendantAttorney == null ? "" : $scope.DefendantAttorney;
        var judgeName = $scope.JudgeName == undefined || $scope.JudgeName == null ? "" : $scope.JudgeName;
        var claimNumber = $scope.ClaimNumber == undefined || $scope.ClaimNumber == null ? $scope.lssClaimNumber : $scope.ClaimNumber;
        var county = $scope.litcount == null ? $scope.lssCountyValue : $scope.litcount;

        $.ajax({
            url: InsertfindCaseseAPI,
            data: {
                iEmpId: profileData.EmployeeId,
                envId: profileData.EnvId,
                country: $scope.countryData,
                state: $scope.stateText,
                county: county,
                claim_number: claimNumber,
                case_number: caseNumber,
                case_name: caseName
            },
            dataType: "json",
            async: false,
            success: function (result) {
                console.log(result);
            },
            error: function (result) {
                console.log(result);
            }
        });

        if ($scope.transactionId == undefined || $scope.transactionId == null || $scope.transactionId == "") {
            $.ajax({
                url: CalculateLitigationScanDurationAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    state: $scope.stateText,
                    county: $scope.countyText,
                    court_name: $scope.CourtName == undefined || $scope.CourtName == null ? "" : $scope.CourtName,
                    claim_number: claimNumber,
                    case_number: caseNumber,
                    case_name: caseName,
                    category: caseTypeText,
                    plaintiff_attorney: plaintiffAttorney,
                    defendant_attorney: defendantAttorney,
                    judge_name: judgeName,
                    litigation_scan_type: litigationScanType,
                    lss_claim_number: $scope.MatterClaimNumber,
                    matter_id: matterId,
                    iEmpId: profileData.EmployeeId,
                    email: emailtext
                },
                dataType: "json",
                success: function (result) {
                    if (result == "") {
                        if ($scope.countyText == "") {
                            GetPreInData(true, $scope.stateText, $scope.countyText);
                        }
                        else {
                            if (EmailNotificationPremonition) {
                                bootbox.dialog({
                                    message: "In case LitigationScan is not ready, please provide an email address to get the notification. An email will be sent to this email, when Scan is ready:'" + '<form class="form-group"> ' +
                                        '<input id="Email" name="Email" type="email" class="form-control input-md"> ' +
                                        ' </form>  ',
                                    title: "Legal Solutions Suite",
                                    buttons: {
                                        ok: {
                                            label: "ok",
                                            callback: function (result) {
                                                $scope.Email = Email.value;
                                                var emailtext = $scope.Email
                                                if (emailtext !== '') {
                                                    if (emailtext && !commonLssService.isValidEmailAddress(emailtext)) {
                                                        showLssNotification("", "Email format is not valid", 'warning');
                                                        return false;
                                                    }
                                                }

                                                GetPreInData(true, $scope.stateText, $scope.countyText);
                                                ResetScopeValues();

                                            }
                                        },
                                        cancel: {
                                            label: "Cancel",
                                            callback: function () {
                                                GetPreInData(true, $scope.stateText, $scope.countyText);
                                                $scope.IsDialogOpen = false;
                                                ResetScopeValues();
                                            }
                                        },
                                    }
                                });
                            }
                            else {
                                GetPreInData(true, $scope.stateText, $scope.countyText);
                                $scope.IsDialogOpen = false;
                                ResetScopeValues();
                            }
                        }
                    }
                    if (result !== null && result != "" && result != undefined) {
                        $scope.LitigationScanMessage = "Litigation Scan with same search criteria was done " + result + " days ago.<br/>Do you want to see previous report?<br/>Click Yes to see previous report and No to run new Litigationscan.";
                        if ($scope.IsDialogOpen == false) {
                            bootbox.dialog({
                                closeButton: false,
                                message: $scope.LitigationScanMessage,
                                title: $scope.Labels.LegalSolutionSuite,
                                buttons: {
                                    Yes: {
                                        label: $scope.Labels.lblYes,
                                        callback: function () {
                                            GetPreInData(false, $scope.stateText, $scope.countyText);
                                            $scope.IsDialogOpen = false;
                                            ResetScopeValues();
                                        }
                                    },
                                    No: {
                                        label: $scope.Labels.lblNo,
                                        callback: function () {
                                            if (EmailNotificationPremonition) {
                                                bootbox.dialog({
                                                    message: "In case LitigationScan is not ready, please provide an email address to get the notification. An email will be sent to this email, when Scan is ready:'" + '<form class="form-group"> ' +
                                                        '<input id="Email" name="Email" type="email" class="form-control input-md"> ' +
                                                        ' </form>  ',
                                                    title: "Legal Solutions Suite",
                                                    buttons: {
                                                        ok: {
                                                            label: "ok",
                                                            callback: function (result) {
                                                                $scope.Email = Email.value;
                                                                var emailtext = $scope.Email
                                                                if (emailtext !== '') {
                                                                    if (emailtext && !commonLssService.isValidEmailAddress(emailtext)) {
                                                                        showLssNotification("", "Email format is not valid", 'warning');
                                                                        return false;
                                                                    }
                                                                }
                                                                GetPreInData(true, $scope.stateText, $scope.countyText);
                                                                $scope.IsDialogOpen = false;
                                                                ResetScopeValues();
                                                            }
                                                        },
                                                        cancel: {
                                                            label: "Cancel",
                                                            callback: function () {
                                                                GetPreInData(true, $scope.stateText, $scope.countyText);
                                                                $scope.IsDialogOpen = false;
                                                                ResetScopeValues();
                                                            }
                                                        },
                                                    }
                                                });
                                            }
                                            else {
                                                GetPreInData(true, $scope.stateText, $scope.countyText);
                                                $scope.IsDialogOpen = false;
                                                ResetScopeValues();
                                            }
                                        }
                                    }

                                }
                            });
                            $scope.IsDialogOpen = true;
                        }
                    }
                    $scope.EnableSavedSearch = true;
                },
                error: function (result) {
                    $scope.LitigationScanMessage = "Error occured during Litigation Scan Search.Please contact to administrator.";
                }
            });
        }
        else {
            GetPreInData(false, $scope.stateText, $scope.countyText);
            ResetScopeValues();
        }
    }

    function GetPreInData(isYes, state, county) {
        var litigationScanType = $("input[name='LitiScanType']:checked").val();
        var caseTypeText = ($('#cmbCategory').data("kendoComboBox").text() == 'Other' ? $('#OtherCaseType').val() : $('#cmbCategory').data("kendoComboBox").text());
        var stateText = $('#State').data('kendoComboBox').text();
        var countyText = county == '' ? $scope.litcount : county;
        var caseNumber = $scope.CaseNumber == undefined || $scope.CaseNumber == null ? "" : $scope.CaseNumber;
        var caseName = $scope.CaseName == undefined || $scope.CaseName == null ? "" : $scope.CaseName;
        var emailtext = $scope.Email == undefined || $scope.Email == null ? "" : $scope.Email;
        var matterId = $scope.MatterId == undefined || $scope.MatterId == null ? "0" : $scope.MatterId;
        var plaintiffAttorney = $scope.PlaintiffAttorney == undefined || $scope.PlaintiffAttorney == null ? "" : $scope.PlaintiffAttorney;
        var defendantAttorney = $scope.DefendantAttorney == undefined || $scope.DefendantAttorney == null ? "" : $scope.DefendantAttorney;
        var judgeName = $scope.JudgeName == undefined || $scope.JudgeName == null ? "" : $scope.JudgeName;
        var claimNumber = $scope.ClaimNumber == undefined || $scope.ClaimNumber == null ? "0" : $scope.ClaimNumber;

        var validator = $('#panelbar').kendoValidator({
            rules: {
                StateRule: function (input) {
                    var isValid = true;
                    if (input.is("[id=State]")) {
                        if (typeof stateText == null || stateText == "")
                            isValid = false;
                    }
                    return isValid;
                },

                CountyRule: function (input) {
                    var isValid = true;
                    if (input.is("[id=LitCounty]")) {
                        if (typeof countyText == null || countyText == "")
                            isValid = false;
                    }
                    return isValid;
                },
                //CaseTypeRule: function (input) {
                //   var isValid = true;
                //    if (input.is("[id=cmbCategory]")) {
                //        if (litigationScanType == 'PRE' && (typeof caseTypeText == null || caseTypeText == ""))
                //            isValid = false;
                //    }
                //    return isValid;
                //},

                //    CaseNumberRule: function (input) {

                //        var isValid = true;
                //        if (input.is("[id=CaseNumber]")) {
                //            if (litigationScanType == 'IN' && (typeof caseNumber == null || caseNumber == ""))
                //                isValid = false;
                //        }
                //        return isValid;
                //    },
                //    CaseNameRule: function (input) {

                //        var isValid = true;
                //        if (input.is("[id=CaseName]")) {
                //            if (litigationScanType == 'IN' && (typeof caseName == null || caseName == ""))
                //                isValid = false;
                //        }
                //        return isValid;
                //    }
            },
            messages: {
                StateRule: 'Please select state.',
                CountyRule: 'Please select County'
                //CaseTypeRule: 'Please select case type.',
                //CaseNumberRule: 'Please enter case number.',
                //CaseNameRule: 'Please enter case name.'
            }

        }).data("kendoValidator");

        if (validator.validate() || ($scope.transactionId == undefined && $scope.transactionId == null && $scope.transactionId == "")) {
            kendo.ui.progress($("#panelbar"), true);
            $.ajax({
                url: getLitigationScanDataAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    state: stateText,
                    county: countyText,
                    court_name: $scope.CourtName == undefined || $scope.CourtName == null ? "" : $scope.CourtName,
                    claim_number: claimNumber,
                    case_number: caseNumber,
                    case_name: caseName,
                    category: caseTypeText,
                    plaintiff_attorney: plaintiffAttorney,
                    defendant_attorney: defendantAttorney,
                    judge_name: judgeName,
                    litigation_scan_type: litigationScanType,
                    transaction_id: $scope.transactionId,
                    lss_claim_number: $scope.MatterClaimNumber,
                    matter_id: matterId,
                    isNewSearch: isYes,
                    iEmpId: profileData.EmployeeId,
                    email: emailtext
                },
                dataType: "json",
                success: function (result) {
                    if (result !== null) {

                        if (litigationScanType == "PRE") {
                            $(".divInSuite").css("display", "none");
                            $(".divPreSuite").css("display", "block");
                            $scope.searchCriteria = "Pre-Suit Legal Insights Search Result";
                        }
                        else if (litigationScanType == "IN") {
                            $(".divPreSuite").css("display", "block");
                            $(".divInSuite").css("display", "block");
                            $scope.searchCriteria = "In-Suit Legal Insights Search Result";
                        }

                        if (result.description != undefined && result.description != null && result.description != "") {
                            showLssNotification("Response From Premonition:", result.description, 'warning');
                            $("#LitigationScanSection").hide();
                        }
                        else {

                            $(".litigation-result-header").show();
                            $("#LitigationScanSection").show();
                            $scope.state = result.state;
                            $scope.county = result.county;
                            if (result.court_name != undefined && result.court_name != null && result.court_name != "") {
                                $scope.court_name = result.court_name;
                                $scope.CourtName = result.court_name;
                            }
                            if (result.claim_number != undefined && result.claim_number != null && result.claim_number != "") {
                                $scope.claim_number = result.claim_number;
                                $scope.ClaimNumber = result.claim_number;
                            }
                            $scope.lss_claim_number = result.lss_claim_number;
                            if (result.case_number != undefined && result.case_number != null && result.case_number != "") {
                                $scope.case_number = result.case_number;
                                $scope.CaseNumber = result.case_number;
                            }
                            if (result.case_name != undefined && result.case_name != null && result.case_name != "") {
                                $scope.case_name = result.case_name;
                                $scope.CaseName = result.case_name;
                            }
                            $scope.court_counts = result.court_counts;
                            $scope.court_outc = result.court_outc;
                            $scope.court_outcome = result.court_outc == "N/A" ? "N/A" : result.court_outc + '%';
                            $scope.court_cd = result.court_cd;
                            $scope.opp_counts = result.opp_counts;
                            $scope.opp_outc = result.opp_outc;
                            $scope.opp_outcome = result.opp_outc == "N/A" ? "N/A" : result.opp_outc + '%';
                            $scope.opp_cd = result.opp_cd;
                            $scope.def_counts = result.def_counts;
                            $scope.def_outc = result.def_outc;
                            $scope.def_outcome = result.def_outc == "N/A" ? "N/A" : result.def_outc + '%';
                            $scope.def_cd = result.def_cd;
                            $scope.category = result.category;
                            $scope.case_type = 'Case Type: ' + ($('#cmbCategory').data("kendoComboBox").text() == 'Other' ? $('#OtherCaseType').val() : $('#cmbCategory').data("kendoComboBox").text());
                            if (result.plaintiff_attorney != undefined && result.plaintiff_attorney != null && result.plaintiff_attorney != "") {
                                $scope.plaintiff_attorney = result.plaintiff_attorney;
                                $scope.PlaintiffAttorney = result.plaintiff_attorney;
                            }
                            if (result.defendantattorney != undefined && result.defendantattorney != null && result.defendantattorney != "") {
                                $scope.defendantattorney = result.defendantattorney;
                                $scope.DefendantAttorney = result.defendantattorney;
                            }
                            if (result.judicialofficer != undefined && result.judicialofficer != null && result.judicialofficer != "") {
                                $scope.judgeName = result.judicialofficer;
                                $scope.JudgeName = result.judicialofficer;
                            }

                            $scope.LitiScanType = $("input[name='LitiScanType']:checked").val();
                            $scope.lstOptimalLawyerVM = result.lstOptimalLawyerVM;
                            $scope.email = result.email;
                            $scope.panelCounselRate = result.panelCounselRate;
                            $scope.costToLitigate = result.costToLitigate;
                            $scope.transactionId = result.transaction;
                            $scope.uuid = result.uuid;
                            LoadPreInDataSource(false);
                            $scope.$apply();
                        }
                        var panelBar = $("#templatePreviousPreSuiteInfo").kendoPanelBar().data("kendoPanelBar");
                        $scope.CollapsePanel(panelBar);
                        panelBar = $("#templatePreviousInSuiteInfo").kendoPanelBar().data("kendoPanelBar");
                        $scope.CollapsePanel(panelBar);
                        kendo.ui.progress($("#panelbar"), false);
                    }

                },
                error: function (result) {
                    kendo.ui.progress($("#panelbar"), false);
                }
            });
        }
        else {
            $("#LitigationScanSection").hide();
        }
    }

    $('input[name=LitiScanType]').change(function () {
        var litigationScanType = $("input[name='LitiScanType']:checked").val();
        if (litigationScanType == "PRE") {
            $(".divInSuite").css("display", "none");
            $(".divPreSuite").css("display", "block");
        }
        else if (litigationScanType == "IN") {
            $(".divPreSuite").css("display", "block");
            $(".divInSuite").css("display", "block");
        }
        // ResetControls();
    });

    $('button[name=bannerBtn]').click(function () {

        $("#banner").css("display", "none");
        $("#LTS").css("display", "block");

    });

    $scope.clearLitiScanFilter = function () {

        // $("#rdPreSuite").prop('checked', 'checked');
        $('#templatePreviousPreSuiteInfo').hide();
        $('#templatePreviousInSuiteInfo').hide();
        $('#State').data('kendoComboBox').select(function (dataItem) {
            return dataItem.State === $scope.LitScanStateValue;
        });
        $('#LitCounty').data('kendoComboBox').select(function (dataItem) {
            return dataItem.county === $scope.LitScanCountyValue;
        });
        $('#County').data('kendoComboBox').select(function (dataItem) {
            return dataItem.Name === $scope.LitScanCountyValue;
        });
        $('#cmbCategory').data('kendoComboBox').select(function (dataItem) {
            return dataItem.CaseType === $scope.LitScanCaseTypeText;
        });
        $scope.transactionId = "";
        ResetControls();
    }

    function ResetScopeValues() {
        $scope.case_name = "";
        $scope.case_number = "";
        $scope.category = "";
        $scope.claim_number = "";
        $scope.court_counts = "";
        $scope.court_name = "";
        $scope.court_outc = "";
        $scope.court_outcome = "";
        $scope.def_counts = "";
        $scope.def_outc = "";
        $scope.def_outcome = "";
        $scope.opp_counts = "";
        $scope.opp_outc = "";
        $scope.opp_outcome = "";
        $scope.searchCriteria = "";
        $(".litigation-result-header").hide();
        $scope.stateText = "";
        $scope.countyText = "";
        $scope.transactionId = "";
        $scope.LitigationScanMessage = "";
        $scope.LitScanStateValue = "";
        $scope.LitScanCountyValue = "";
        $scope.panelCounselRate = "";
        $scope.costToLitigate = "";
        $scope.email = "";
        //  $scope.DefendantAttorney = "";
        //    $scope.CaseName = "";
        //    $scope.CaseNumber = "";
        $scope.CaseType = "";
        //     $scope.JudgeName = "";
        //    $scope.CourtName = "";

    }

    function ResetControls() {
        $("#LitigationScanSection").hide();
        ResetScopeValues();
        $scope.plaintiff_attorney = "";
        $scope.PlaintiffAttorney = "";
        $scope.ClaimNumber = "";
        $scope.DefendantAttorney = "";
        $scope.CaseName = "";
        $scope.CaseNumber = "";
        $scope.JudgeName = "";
        $scope.CourtName = "";
        $scope.EnableSearch = false;
        $scope.EnableSavedSearch = false;
        $scope.$apply();
    }
    $scope.FillData = function (e) {
        kendo.ui.progress($("#panelbar"), true);
        e.preventDefault();
        var item = this.dataItem($(e.currentTarget).closest("tr"));
        $scope.CountyValue = item.county;
        $scope.Stval = item.state;
        $scope.MappingLssCounty = false;
        //BindDropdownList(item.state, item.county);
        $scope.Email = item.email;
        $scope.EnableSearch = false;
        $scope.EnableSavedSearch = false;
        $.ajax({
            url: GetLSSScanCountyAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                litigationcountyval: $scope.CountyValue,
                Statecode: $scope.Stval
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                if (result !== null & result != 0) {
                    $scope.lSScount = result[0].county;
                }
                else {
                    $scope.lSScount = "";
                }
                BindDropdownList(item.state, item.county, $scope.lSScount);
            },

        });
        if (item.case_number != undefined && item.case_number != "") {
            $("#rdInSuite").prop('checked', 'checked').trigger('change');
            $scope.CourtName = item.court_name;
            $scope.CaseName = item.case_name;
            $scope.CaseNumber = item.case_number;

        }
        else {
            $("#rdPreSuite").prop('checked', 'checked').trigger('change');
            $("#cmbCategory").data("kendoComboBox").select(function (dataItem) {
                return dataItem.CaseType === item.category;
            });
            $scope.PlaintiffAttorney = item.plaintiff_attorney;

        }
        $scope.transactionId = item.transactionId;
        //$scope.loadLigitigationScanData(item.state, item.county);
        var panelBar = $("#templatePreviousPreSuiteInfo").kendoPanelBar().data("kendoPanelBar");
        $scope.CollapsePanel(panelBar);
        panelBar = $("#templatePreviousInSuiteInfo").kendoPanelBar().data("kendoPanelBar");
        $scope.CollapsePanel(panelBar);

        kendo.ui.progress($("#panelbar"), false);
    }
    $scope.ShowHideOtherCaseType = function () {
        if ($('#cmbCategory').data("kendoComboBox").text() == 'Other')
            $('#OtherCaseType').css('display', 'block');
        else
            $('#OtherCaseType').css('display', 'none');
    }

    $scope.PreviousPreSuiteInfoGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Pre-Suite Litigation Search History Grid Export', 'PreviousPreSuiteInfoGrid'));
    $scope.PreviousPreSuiteInfoGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                if ($scope.PremonitionLogDSResult != undefined && $scope.PremonitionLogDSResult != null) {
                    var result = $.map($scope.PremonitionLogDSResult, function (val, key) {
                        if (val.APIKey == 'PremPreSuiteLitiScanURL')
                            return val;
                    });
                    var parameter = jQuery.map(result, function (n, i) {
                        var jsonRequestedParam = JSON.parse(n.RequestedParameter);
                        jsonRequestedParam.lss_claim_number = n.ClaimNumber;
                        jsonRequestedParam.LastUpdatedBy = n.LastUpdatedBy;
                        jsonRequestedParam.transactionId = n.TransactionId;
                        return jsonRequestedParam;
                    });
                    setTimeout(function () {
                        options.success(parameter);
                    }, 500);
                } else {
                    setTimeout(function () {
                        options.success([]);
                    }, 500);
                }
            }
        },
        pageSize: $scope.PreviousPreSuiteInfoGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "PremLogId",
                fields: {
                    PremLogId: { type: "number" },
                    RequestedParameter: { type: "string" },
                    APIKey: { type: "string" },
                    TransactionId: { type: "string" },
                    ClaimNumber: { type: "string" },
                    LastUpdatedBy: { type: "date" },
                }
            }
        }
    });

    $scope.gridData = {
        PageNumber: 1,
        TotalRecordToFetch: $scope.PreviousPreSuiteInfoGridOptions.pageable.pageSize
    };
    $scope.PreviousInSuiteInfoGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS In-Suite Litigation Search History Grid Export', 'PreviousInSuiteInfoGrid'));
    $scope.PreviousInSuiteInfoGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                if ($scope.PremonitionLogDSResult != undefined && $scope.PremonitionLogDSResult != null) {
                    var result = $.map($scope.PremonitionLogDSResult, function (val, key) {
                        if (val.APIKey == 'PremInSuiteLitiScanURL')
                            return val;
                    });
                    var parameter = jQuery.map(result, function (n, i) {
                        var jsonRequestedParam = JSON.parse(n.RequestedParameter);
                        jsonRequestedParam.lss_claim_number = n.ClaimNumber;
                        jsonRequestedParam.LastUpdatedBy = n.LastUpdatedBy;
                        jsonRequestedParam.transactionId = n.TransactionId;
                        return jsonRequestedParam;
                    });
                    setTimeout(function () {
                        options.success(parameter);
                    }, 500);
                } else {
                    setTimeout(function () {
                        options.success([]);
                    }, 500);
                }
            }
        },
        pageSize: $scope.PreviousInSuiteInfoGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "PremLogId",
                fields: {
                    PremLogId: { type: "number" },
                    RequestedParameter: { type: "string" },
                    APIKey: { type: "string" },
                    TransactionId: { type: "string" },
                    ClaimNumber: { type: "string" },
                    LastUpdatedBy: { type: "date" },
                }
            }
        }
    });

    $scope.gridData = {
        PageNumber: 1,
        TotalRecordToFetch: $scope.PreviousInSuiteInfoGridOptions.pageable.pageSize
    };

    $scope.PreviousPreSuiteInfoGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Pre-Suite Litigation Search History Grid Export', 'PreviousPreSuiteInfoGrid');
    };
    $scope.PreviousPreSuiteInfoGridOptions.columns = [{
        field: "state",
        title: "State"
    }, {
        field: "county",
        title: "County"

    }, {
        field: "lss_claim_number",
        title: "Claim Number"

    }, {
        field: "category",
        title: "Case Type"
    },
    {
        field: "plaintiff_attorney",
        title: "Plaintiff Attorney"
    }, {
        field: "LastUpdatedBy",
        title: "Date Submitted",
        template: "<div>#= kendo.toString(kendo.parseDate(LastUpdatedBy, 'yyyy-MM-dd'), 'MM/dd/yyyy') #</div>"
    },
    {
        field: "email",
        title: "Email Notification",
        hidden: true
    },
    { command: { text: "View Report", click: $scope.FillData }, title: " ", width: "180px" }];

    $scope.PreviousPreSuiteInfoGrid = $("#PreviousPreSuiteInfoGrid").kendoGrid($scope.PreviousPreSuiteInfoGridOptions).data("kendoGrid");

    $scope.PreviousInSuiteInfoGridOptions.columns = [{
        field: "state",
        title: "State"
    }, {
        field: "county",
        title: "County"

    }, {
        field: "lss_claim_number",
        title: "Claim Number"

    }, {
        field: "court_name",
        title: "Court Name"
    },
    {
        field: "case_number",
        title: "Case Number"
    }, {
        field: "case_name",
        title: "Case Name"
    }, {
        field: "LastUpdatedBy",
        title: "Date Submitted",
        template: "<div>#= kendo.toString(kendo.parseDate(LastUpdatedBy, 'yyyy-MM-dd'), 'MM/dd/yyyy') #</div>"
    },
    {
        field: "email",
        title: "Email Notification",
        hidden: true
    },
    { command: { text: "View Report", click: $scope.FillData }, title: " ", width: "180px" }];

    $scope.PreviousInSuiteInfoGrid = $("#PreviousInSuiteInfoGrid").kendoGrid($scope.PreviousInSuiteInfoGridOptions).data("kendoGrid");
    $scope.CollapsePanel = function (panel) {
        var item = panel.select();
        if (item.hasClass("k-state-active")) {
            item.removeClass("k-state-active");
            panel.collapse(item);
        }
    }
    setTimeout(function () {
        options.success(parameter);
    }, 500);

    LoadPreInDataSource(true);
    function LoadPreInDataSource(ispageload) {
        $.ajax({
            url: GetPremonitionLogAPI,
            data: {
                iEnvId: profileData.EnvId,
                iEmpId: profileData.EmployeeId,
                // matterId: $scope.MatterId
                matterId: ($scope.MatterId == undefined || $scope.MatterId == null ? "0" : $scope.MatterId)
            },
            dataType: "json",
            success: function (result) {
                if (result !== null) {
                    $scope.PremonitionLogDSResult = result;

                    $('#PreviousPreSuiteInfoGrid').data("kendoGrid").dataSource.read();
                    $('#PreviousInSuiteInfoGrid').data("kendoGrid").dataSource.read();

                    if (ispageload) {
                        var panelBar = $("#templatePreviousPreSuiteInfo").kendoPanelBar().data("kendoPanelBar");
                        panelBar.select(panelBar.element.children("li")[0]);
                        var item = panelBar.select();
                        panelBar.expand(item);
                        item.addClass("k-state-active");
                        panelBar = $("#templatePreviousInSuiteInfo").kendoPanelBar().data("kendoPanelBar");
                        panelBar.select(panelBar.element.children("li")[0]);
                        var item = panelBar.select();
                        panelBar.expand(item);
                        item.addClass("k-state-active");
                    }

                }
            },
            error: function (result) {

            }
        });
    }

    // $('#templatePreviousPreSuiteInfo').show();
    // $('#templatePreviousInSuiteInfo').show();

    function ShowTemplatePreviousPreSuiteInfo() {
        if ($('#PreviousPreSuiteInfoGrid').css('display') == 'none') {
            $("#PreviousPreSuiteInfoGrid").css("display", "block")
        }
        else {
            $("#PreviousPreSuiteInfoGrid").css("display", "none")
        }
    }
    function ShowTemplatePreviousInSuiteInfo() {
        if ($('#PreviousInSuiteInfoGrid').css('display') == 'none') {
            $("#PreviousInSuiteInfoGrid").css("display", "block")
        }
        else {
            $("#PreviousInSuiteInfoGrid").css("display", "none")
        }
    }

    $scope.PrintLitigationScanSection = function () {

        var litigationScanType = $("input[name='LitiScanType']:checked").val();
        $("#divCaseName").css("display", "none");
        var title = '';
        if (litigationScanType == "PRE") {
            $(".tdInSuite").css("display", "none");
            $("#trPreSuite").css("display", "table-row");
            title = 'Pre-Suit Legal Insights';
        }
        else if (litigationScanType == "IN") {
            $(".tdInSuite").css("display", "block");
            $("#trPreSuite").css("display", "none");
            title = 'In-Suit Legal Insights';
        }
        $("#LitigationScanSection-criteria").show();
        var divToPrint = document.getElementById('LitigationScanSection');
        var htmlToPrint = '';
        htmlToPrint = divToPrint.outerHTML;
        newWin = window.open("");
        newWin.document.write("<span class='dxc-logo'></span><h3 align='center' style='margin-right:150px !important;'>" + title + "</h3><hr/>");
        newWin.document.write(htmlToPrint);
        newWin.document.write("<div class='copyright'>" + $scope.CommonLabels.Copyright + "</div>");
        setTimeout(function () {
            newWin.print();
            newWin.close();
        }, 100);
        $("#LitigationScanSection-criteria").hide();
        $(".tdInSuite").css("display", "table-cell");
        $("#divCaseName").css("display", "block");
        $("#trPreSuite").css("display", "table-row");
    }
    var pathName = window.location.pathname.startsWith('/') ? window.location.pathname : '/' + window.location.pathname;
    pathName = window.location.pathname.endsWith('/') ? pathName : pathName + '/';
    console.log(pathName);
    $scope.DownloadAsPDFLitigationScanSection = function () {
        kendo.ui.progress($("#panelbar"), true);
        var litigationScanType = $("input[name='LitiScanType']:checked").val();
        $("#divCaseName").css("display", "none");
        var title = '';
        if (litigationScanType == "PRE") {
            $(".tdInSuite").css("display", "none");
            $("#trPreSuite").css("display", "table-row");
            title = 'Pre-Suit Legal Insights';
        }
        else if (litigationScanType == "IN") {
            $(".tdInSuite").css("display", "block");
            $("#trPreSuite").css("display", "none");
            title = 'In-Suit Legal Insights';
        }
        $("#LitigationScanSection-criteria").show();
        var divToPrint = document.getElementById('LitigationScanSection');
        var htmlToPrint = '<style>body{position: relative;height:980px;} #LitigationScanSection,h3,.dxc-logo{margin-left:40px;margin-right:40px;}h3{margin-top:40px;}.fa-briefcase:before {content: "\\f0b1";}.fa-university:before {content: "\\f19c";}.font-awesome-style {font-size: 40px !important;line-height: 1.156 !important;color: #004691;}.fa {display: inline-block;font: normal normal normal 14px/1 FontAwesome;font-size: inherit;text-rendering: auto;-webkit-font-smoothing: antialiased;-moz-osx-font-smoothing: grayscale;}@font-face {font-family: "FontAwesome";src: url("Content/fonts/fontawesome-webfont.eot?v=4.7.0");src: url("Content/fonts/fontawesome-webfont.eot?#iefix&v=4.7.0") format("embedded-opentype"), url("Content/fonts/fontawesome-webfont.woff2?v=4.7.0") format("woff2"), url("Content/fonts/fontawesome-webfont.woff?v=4.7.0") format("woff"), url("Content/fonts/fontawesome-webfont.ttf?v=4.7.0") format("truetype"), url("Content/fonts/fontawesome-webfont.svg?v=4.7.0#fontawesomeregular") format("svg");font-weight: normal;font-style: normal;}.litigation-saturate {-webkit-filter: saturate(3);filter: saturate(3);}.print-label {font-weight: bold !important;}.litigation-table {width: 100% !important;}.litigation-table > tbody > tr > td {border-top: 1px solid #a5adb8 !important;border-left: 1px solid #a5adb8 !important;border-bottom: 1px solid #a5adb8 !important;border-right: 1px solid #a5adb8 !important; padding: 8px;line-height: 1.42857143;vertical-align: top;}table {border-spacing: 0;border-collapse: collapse;}.dxc-logo {background-image: url(Content/images/csc_logo/csc-logo-small.png);background-repeat: no-repeat;background-position: center center;background-size: 223px auto;background-color: #fff !important;width: 22.3%;height: 50px;padding: 0% 0% 0% 0%;display: block;float: left;margin-top: -15px;}.copyright {position: absolute;right: 0;bottom: 0;left: 0;padding: 1rem;text-align: center;}</style>';

        htmlToPrint += "<span class='dxc-logo'></span><h3 align='center' style='margin-right:190px !important;'>" + title + "</h3><hr style='margin-left:40px !important; margin-right:40px !important;'/>";
        htmlToPrint += divToPrint.outerHTML;
        htmlToPrint += "<div class='copyright'>" + $scope.CommonLabels.Copyright + "</div>";

        var pathName = window.location.pathname.startsWith('/') ? window.location.pathname : '/' + window.location.pathname;
        pathName = window.location.pathname.endsWith('/') ? pathName : pathName + '/';

        var baseURL = window.location.protocol + "//" + window.location.host + pathName;
        htmlToPrint = htmlToPrint.replace(new RegExp(escapeRegExp('Content/'), 'g'), baseURL + 'Content/');
        $("#LitigationScanSection-criteria").hide();
        $(".tdInSuite").css("display", "table-cell");
        $("#divCaseName").css("display", "block");
        $("#trPreSuite").css("display", "table-row");
        var litigationScanDataVM = { htmlToPDF: htmlToPrint }
        $.ajax({
            url: GetLitigationScanPDFByteArrayAPI,
            data: litigationScanDataVM,
            method: "POST",
            cache: false,
            success: function (result) {
                if (result !== null) {
                    var sampleArr = base64ToArrayBuffer(result);
                    saveByteArray(title, sampleArr);
                }
                kendo.ui.progress($("#panelbar"), false);
            },
            error: function (result) {
                kendo.ui.progress($("#panelbar"), false);
            }
        });

    }
    function escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    function saveByteArray(reportName, byte) {
        var blob = new Blob([byte], { type: "application/pdf" });
        var link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        var fileName = reportName;
        link.download = fileName;
        link.click();
    };
    function base64ToArrayBuffer(base64) {
        var binaryString = window.atob(base64);
        var binaryLen = binaryString.length;
        var bytes = new Uint8Array(binaryLen);
        for (var i = 0; i < binaryLen; i++) {
            var ascii = binaryString.charCodeAt(i);
            bytes[i] = ascii;
        }
        return bytes;
    }

    var grid1 = $("#PreviousPreSuiteInfoGrid").data("kendoGrid");

    grid1.element
        .find(".k-pager-refresh")
        .bind("click", function (e) {
            //e.preventDefault();
            grid1.dataSource.page(1);
            //grid1.dataSource.read();
            //$scope.PremonitionLogPreSuiteDataSource.read();
            //$scope.PreviousPreSuiteInfoGrid.setDataSource($scope.PremonitionLogPreSuiteDataSource);
            //$('#PreviousPreSuiteInfoGrid').data('kendoGrid').refresh();
        });

    var grid2 = $("#PreviousInSuiteInfoGrid").data("kendoGrid");

    grid2.element
        .find(".k-pager-refresh")
        .bind("click", function (e) {
            //e.preventDefault();
            grid2.dataSource.page(1);
            //grid2.dataSource.read();
            //$scope.PremonitionLogInSuiteDataSource.read();
            //$scope.PreviousInSuiteInfoGrid.setDataSource($scope.PremonitionLogInSuiteDataSource);
            //$('#PreviousInSuiteInfoGrid').data('kendoGrid').refresh();
        });

}]); //End of Notes controller
