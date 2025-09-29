lssMvcApp.controllerProvider.register("TimekeeperCtrl", ['$scope', 'commonLssService', '$filter', function ($scope, commonLssService, $filter) {
    updateTokens();
    commonLssService.setTitle("Time Keeper");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmTimekeeper) != 'undefined')
            confirmLeavePage(event, $scope.frmTimekeeper.$dirty, commonLssService.getTarget())
    })

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsLF = commonLssService.getCurrentLabels();
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("SetTimekeeperRates");
    $scope.currentCompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.currentUserGroupCode = localStorageService.get("userProfileData").UserGroupCode;
    $scope.showLawfirm = ($scope.currentCompanyTypeCode === 'D');
    $scope.disableLawfirm = ($scope.currentCompanyTypeCode === 'L');
    $scope.DisplayDiversity = false;
    $scope.ISLoginDetails = false;
    $scope.SelectAllStatus = "NONE";
    $scope.disableSelectAllBtn = true;
    $scope.BulkDeclineClicked = false;
    $scope.CountSelection = 0;
    $scope.DisableDivsion = false;
    $scope.AllowEditDeclinedRate = false;

    $.ajax({
        url: getsystemparentcoAPI,
        async: false,
        data: {
            envId: localStorageService.get("userProfileData").EnvId
        },
        dataType: "json",
        success: function (data) {
            $scope.DisplayDiversity = data[0].DISPLAYDIVERSITYFIELDIND == "Y" ? true : false;
            $scope.AllowEditDeclinedRate = ($scope.currentUserGroupCode.toUpperCase() === 'ADMINISTRATOR' && $scope.currentCompanyTypeCode.toUpperCase() === 'L' && data[0].EDIT_DECLINED_RATES_IND === "Y") ? true : false;
        }
    });

    var addressDialog = $("#addressDialog");
    addressDialog.hide();
    if ($scope.disableLawfirm) {
        $scope.disableLawfirmClass = "declined"
        $scope.disableclass = "k-state-disabled";
        $('#LawFirmComboBox').attr('disabled', 'disabled');
    }
    else {
        $scope.disableLawfirmClass = "";
    }
    $scope.IsBarAdmittanceDate = false;
    $scope.IsYearsOfExperience = false;
    $scope.IsWrongCombination = false;
    $scope.screenConfig = localStorageService.get("screenConfigInfo").ScreenInfo[SetTimeKeeperRateConfig];
    $scope.showBtnGlobalRate = $scope.screenConfig.ConfigDetails[0].Visible;
    $scope.showBtnEmployee = $scope.screenConfig.ConfigDetails[1].Visible;
    $scope.showBtnRate = $scope.screenConfig.ConfigDetails[2].Visible;
    $scope.DisableLawFirmEdit = false;
    $scope.showLFByDiv = false;
    $scope.showGrid = false;
    $scope.showMessage = true;
    $scope.showNewEmployee = false;
    $scope.showNewRate = false;
    $scope.showGlobalRate = false;
    $scope.HasLobOrPrac = true;
    $scope.isShowLFByDiv = false;
    $scope.isTaxReq = false;
    $scope.isBarAdmittanceInd = false;
    $scope.IsYearsOfExperienceInd = false;
    $scope.sourceDivisionInline = null;
    $scope.DisableLFirm = false;
    $scope.DisableGlobalRate = false;
    $scope.initialAppIndVal = '';
    $scope.isArchDivAdmin = localStorageService.get("userProfileData").UserGroupCode.toUpperCase() == 'DIVISION ADMIN';
    if ($scope.isArchDivAdmin)
        $scope.searchDivPlaceholder = localStorageService.get("userProfileData").CompanyName;
    else
        $scope.searchDivPlaceholder = $scope.Labels.PlaceholderAll;
    var searchCompanyID;
    $scope.excExpiredChecked = false;
    var declineind = false;
    $scope.isSearchComboOpened = false;
    $scope.isSearchComboClosed = true;
    var previousApprovalInd = null;
    $scope.IsStatusEnabled = false;

    $scope.checkboxModel = {
        AddAnotherLawFirm: false,
        AddLawFirmOffice: true,
        AddAnotherOffice: true,
        AddLawFirmOfficeEmployees: false,
        AddAnotherEmployee: false,
        AddTkRates: true
    };

    $scope.timekeeperInitialsSize = 20;
    if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
        $scope.IsStatusEnabled = true;
    }

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    if (systemParentCoOptions[0].TAXIDREQIND == "Y") $scope.isTaxReq = true;
    if (systemParentCoOptions[0].BarAdmittanceDateInd == "Y") $scope.isBarAdmittanceInd = true;
    if (systemParentCoOptions[0].YearsOfExperienceInd == "Y") $scope.IsYearsOfExperienceInd = true;

    $.ajax({
        url: commonGetTKInitialsLenghtAPI,
        data: { iEnvId: localStorageService.get("userProfileData").EnvId },
        dataType: "json",
        success: function (result) {
            $scope.timekeeperInitialsSize = result;
        }
    });

    $scope.editTemplatesTitles = {
        EmployeeTemplate: $scope.Labels.AddEmployee,
        RateTemplate: $scope.Labels.AddTimekeeper,
        GlobalRateTemplate: $scope.Labels.GlobalRateUpdate
    };

    $scope.timekeeperDetails = {
        EmployeeName: '',
        CompanyName: '',
        OfficeName: ''
    };

    $scope.DeclineNotes = "";
    $.ajax({
        url: IsLOBVisibleApi,
        data: { iEnvId: localStorageService.get("userProfileData").EnvId },
        dataType: "json",
        success: function (result) {
            $scope.HasLobOrPrac = result;
        }
    });

    $scope.ParentCompanyName = '';
    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
        },
        error: function (result) {
        }
    });

    if ($scope.ParentCompanyName.trim().toUpperCase() === "HUNT INSURANCE" && localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
        $scope.DisableDivsion = true;
    }

    if ($scope.ParentCompanyName === "GAIC" && localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
        $scope.DisableGlobalRate = true;
        $("#addGlobalRateBtn").prop("disabled", true).addClass("k-state-disabled");
    }
    else {
        $scope.DisableGlobalRate = false;
        $("#addGlobalRateBtn").prop("disabled", false).removeClass("k-state-disabled");
    }

    $scope.isdiversityforEmployeeNotRequired = false;
    if ($scope.ParentCompanyName.toUpperCase().indexOf("INTACT") >= 0) {
        $scope.isdiversityforEmployeeNotRequired = true;
    }

    $scope.IsExpDateDisabled = false;
    if ($scope.ParentCompanyName.toUpperCase().indexOf("MCIC") >= 0) {
        $scope.IsExpDateDisabled = true;
    }

    $scope.ISLoginDetails = false;
    if (($scope.ParentCompanyName.toUpperCase().indexOf("MCIC") >= 0) && (($scope.currentCompanyTypeCode != 'D') || ($scope.currentUserGroupCode != 'ADMINISTRATOR'))) {
        $scope.ISLoginDetails = true;
    }

    if ($scope.ParentCompanyName.toUpperCase() === "PMAIC") {
        $scope.isRateDivRequired = true;
        $scope.isRateLOBRequired = false;
    } else if ($scope.ParentCompanyName.toUpperCase() === "AIG ZEUS") {
        $scope.isRateLOBRequired = true;
    }
    else if ($scope.ParentCompanyName.toUpperCase() === "STILLWATER") {
        $scope.isRateLOBRequired = false;
    }
    else {
        $scope.isRateDivRequired = false;
        $.ajax({
            url: CheckRowsInDLOBAPI,
            async: false,
            data: { iEnvId: localStorageService.get("userProfileData").EnvId },
            dataType: "json",
            success: function (result) {
                $scope.isRateLOBRequired = result;
                if ($scope.isRateLOBRequired === true) {
                    $scope.isRateDivRequired = true;
                }
            }
        });
    }

    if (localStorageService.get("commondata") == undefined) {
        var _data = $.ajax({
            url: commonAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId
            },
            async: false,
        }).responseText;
        localStorageService.add("commondata", _data);
    }
    function leftPad(number, targetLength) {
        var output = number + '';
        while (output.length < targetLength) {
            output = '0' + output;
        }
        return output;
    }
    function buildcorrectDate(dateformat) {
        var date = leftPad((dateformat.split('/')[1]), 2);
        var month = leftPad((dateformat.split('/')[0]), 2);
        var Year = (dateformat.split('/')[2]);
        return (month + '/' + date + '/' + Year);
    }
    var formats = ["MM/DD/YYYY"];

    $scope.loadGrid = function () {
        $scope.ToggleActiveButtons();
        $scope.isNewSearch = true;
        $scope.showGrid = true;
        $scope.showMessage = false;
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        $scope.showGlobalRate = false;
        $scope.expandedRow = null;
        var ValidDateError = false;

        if ($('#submitteddateFrom')[0].value != '') {
            if (!moment(buildcorrectDate($('#submitteddateFrom')[0].value), formats, true).isValid()) {
                showLssNotification('Info', "Submitted date From field  must be a valid date.", 'error');
                ValidDateError = true;
                return
            }
        }

        if ($('#submitteddateTo')[0].value != '') {
            if (!moment(buildcorrectDate($('#submitteddateTo')[0].value), formats, true).isValid()) {
                showLssNotification('Info', "Submitted date To field must be a valid date.", 'error');
                ValidDateError = true;
                return
            }
        }

        if (($('#submitteddateFrom')[0].value != '') && ($('#submitteddateTo')[0].value != '')) {
            var submitdateFrom = new Date(($('#submitteddateFrom')[0].value));
            var submitdateTo = new Date(($('#submitteddateTo')[0].value));
            if (submitdateFrom > submitdateTo) {
                ValidDateError = true;
                showLssNotification('Info', "Submitted To must be greater than  Submitted From field.", 'error');
            }
        }

        if (ValidDateError == false) {
            var sort = $scope.theGrid.dataSource.sort();
            if (sort) {
                if (sort.length > 0)
                    $scope.theGrid.dataSource.sort(sort[0]);
                else
                    $scope.theGrid.dataSource.sort({ field: "RowNumber", dir: "asc" });
            } else {
                $scope.theGrid.dataSource.page(1);
            }
            $scope.currentOfficeID = null;
            $scope.currentEmployeeID = null;
            commonLssService.SetColumnOrderFromCriteria('theGrid');
            if ($scope.currentCompanyTypeCode === 'L') {
                $("#theGrid .k-grid-approve").hide();
                $("#theGrid .k-grid-decline").hide();
            }
        }

    };

    var addressDialog = $("#addressDialog");
    addressDialog.hide();

    $scope.MelissaAutoComplete = function (formType) {
        var _AddressVerificationConfig;
        _AddressVerificationConfig = commonLssService.getAddressVerificationConfig();
        if (_AddressVerificationConfig === undefined || _AddressVerificationConfig === null || _AddressVerificationConfig.length === 0) {
            return;
        }
        var controlObj = {};
        var pageName = "";
        if (formType === 'LAWFIRM') {
            controlObj.Address1 = $('#LFAddr1');
            controlObj.Address2 = $('#LFAddr2');
            controlObj.Address3 = $('#LFAddr3');
            controlObj.City = $('#LFCity');
            controlObj.State = $('#stateCtrl').data('kendoComboBox');
            controlObj.PostalCode = $('#PostalCode');
            controlObj.Country = $('#country').data('kendoComboBox');
            controlObj.pageName = 'DIVISION';
            controlObj.Address1Class = ".input-LFAddr1";
        }
        else if (formType === 'LAWFIRM_OFFICE') {
            controlObj.Address1 = $('#officeAddr1');
            controlObj.Address2 = $('#officeAddr2');
            controlObj.Address3 = $('#officeAddr3');
            controlObj.City = $('#officeCity');
            controlObj.State = $('#officeState').data('kendoComboBox');
            controlObj.PostalCode = $('#officePostalCode');
            controlObj.Country = $('#officeCountry').data('kendoComboBox');
            controlObj.pageName = 'OFFICE';
            controlObj.Address1Class = ".input-officeAddr1";
        }
        controlObj.MelissaOriginalAddress = $("#hdnMelissaOriginalAddress");
        controlObj.addressDialog = addressDialog;
        controlObj.AddressVerifiedByMelissa = $("#hdnAddressVerifiedByMelissa");
        controlObj.pageId = $("#TKR");

        $.ajax({
            url: getAllCompaniesAddress,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                page_Name: controlObj.pageName
            },
            dataType: "json",
            success: function (result) {
                commonLssService.MelissaAutoComplete(controlObj, result);
            },
            error: function (result) {
            }
        });
        $scope.controlObj = controlObj;
    }

    $scope.EnableVerAddressBtn = function (formType) {
        var editedAddress = "";
        if (formType === 'LAWFIRM') {
            editedAddress = $("#LFAddr1").val() + $("#LFAddr2").val() + $("#LFAddr3").val() + $("#LFCity").val() + $('#stateCtrl').data('kendoComboBox').value() + $('#country').data('kendoComboBox').text() + $("#PostalCode").val();
        }
        else if (formType === 'LAWFIRM_OFFICE') {
            editedAddress = $("#officeAddr1").val() + $("#officeAddr2").val() + $("#officeAddr3").val() + $("#officeCity").val() + $('#officeState').data('kendoComboBox').value() + $('#officeCountry').data('kendoComboBox').text() + $("#officePostalCode").val();
        }
        if (editedAddress.replace(/\s/g, '') == $("#hdnMelissaOriginalAddress").val()) {
            $("#hdnAddressVerifiedByMelissa").val('Y');
        }
        else {
            $("#hdnAddressVerifiedByMelissa").val('N');
        }
    };

    $scope.LawFirmComboBoxDataBound = function () {
        if ($scope.disableLawfirm) {

            $('#LawFirmComboBox').data("kendoComboBox").select(function (dataItem) {
                return dataItem.LawFirmID == localStorageService.get("userProfileData").CompanyId;
            });
            $scope.selectLawfirm = localStorageService.get("userProfileData").CompanyId;
            $('#LawFirmComboBox').data("kendoComboBox").trigger("change");
        }
        $('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
    }

    $scope.getLawFirmByDivisionShowInd = function () {
        $.ajax({
            url: getMaintenanceProcessOptsAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                userGrpId: localStorageService.get("userProfileData").UserGroupId,
                sPageLoc: "../admin/AdminLawStart_data.aspx"
            },
            async: false,
            success: function (result) {
                var checkedBoxesData;
                checkedBoxesData = $filter('filter')(result.Table, {
                    'function_key': 'LF_BYDIV'
                });
                if (checkedBoxesData.length > 0)
                    $scope.showLFByDiv = true;
            },
            error: function (result) {
            }
        });
    }();

    $scope.onOpen = function (event) {
        $scope.isSearchComboOpened = true;
        $scope.isSearchComboClosed = false;
    };
    $scope.onClose = function (event) {
        $scope.isSearchComboClosed = true;
    };

    $scope.clearFilter = function () {
        if ($scope.currentCompanyTypeCode === 'D') {
            $scope.SearchLawFirmDataSource.filter({});
            searchCompanyID = '';
            if ($scope.showLawfirm) {
                $('#LawFirmComboBox').data("kendoComboBox").select(-1);
            }
            $('#LawFirmComboBox').data("kendoComboBox").unbind("change");
            $('#LawFirmComboBox').data("kendoComboBox").bind("change", $scope.LawFirmComboBoxOnChange);
            $scope.LawFirmComboBoxOnChange();
        }
        $("#FirstName").val("");
        $("#LastName").val("");
        $("#TimekeeperInitials").val("");
        $('#ApprovalComboBox').data("kendoComboBox").select(0);
        $("#UserId").val("");
        $('#TKCategoryCdComboBox').data("kendoComboBox").select(0);
        $("#MatterId").val("");
        $('#DivisionComboBox').data("kendoComboBox").select(0);
        $('#LOBCdComboBox').data("kendoComboBox").select(0);
        $scope.excExpiredChecked = false;
        $('#submitteddateFrom').data('kendoDatePicker').value("");
        $('#submitteddateTo').data('kendoDatePicker').value("");
        $('#submitteddateFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#submitteddateFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#submitteddateTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#submitteddateTo').data('kendoDatePicker').max(new Date(2099, 12, 31));
    }

    $scope.submitToOptions = {
        change: function () {
            $scope.toDateChange('submitteddate');
        }
    };

    $scope.submitFromOptions = {
        change: function () {
            $scope.fromDateChange('submitteddate');
        }
    };

    $scope.toDateChange = function (id) {
        var from = $('#' + id + 'From').data('kendoDatePicker');
        var to = $('#' + id + 'To').data('kendoDatePicker');
        var fromDate = from.value();
        var toDate = to.value();

        if (toDate) {
            toDate = new Date(toDate);
            toDate.setDate(toDate.getDate());
            from.max(toDate);
        } else if (fromDate) {
            to.min(new Date(fromDate));
        } else {
            toDate = new Date();
            from.max(toDate);
            to.min(toDate);
        }
    };

    $scope.fromDateChange = function (id) {
        var from = $('#' + id + 'From').data('kendoDatePicker');
        var to = $('#' + id + 'To').data('kendoDatePicker');
        var fromDate = from.value();
        var toDate = to.value();

        if (fromDate) {
            fromDate = new Date(fromDate);
            fromDate.setDate(fromDate.getDate());
            to.min(fromDate);
        } else if (toDate) {
            from.max(new Date(toDate));
        } else {
            toDate = new Date();
            from.max(toDate);
            to.min(toDate);
        }
    };

    $scope.TimekeeperGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSSSetTimekeeerRatesGridExport', 'theGrid'));
    $scope.TimekeeperGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: timekeeperRatesListAPI,
                dataType: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
            },
            update: {
                url: updateTKDetailsAPI
            },
            parameterMap: function (data, type) {
                previousApprovalInd = null;  /*LSS - 14060*/
                $scope.gridData = $scope.takeGridData();
                $scope.gridData.gridFilter = $scope.GetGridFilterData($scope.TimekeeperGridOptions.dataSource.filter());
                if (type === "read") {
                    if ($scope.isNewSearch) {
                        data.skip = 0;
                        data.page = 1;
                        $scope.isNewSearch = false;
                        $scope.TimekeeperGridOptions.dataSource.filter([]);
                        $scope.gridData.gridFilter = [];
                    }
                    $scope.gridData.iFirstRow = (data.page - 1) * data.pageSize + 1;
                    $scope.gridData.iLastRow = (data.page - 1) * data.pageSize + data.pageSize;
                    return JSON.stringify($scope.gridData);
                }
                else if (type === "update") {
                    if ($scope.disableLawfirm) {
                        data.ApprovalInd = "N";
                    }

                    if (data.DivisionId === "0" && $scope.ParentCompanyName.toUpperCase() === "PMAIC" && data.MatterId === "0") {
                        bootbox.dialog({
                            message: "Division is required",
                            title: "Division Maintenance Entry",

                        });
                    }
                    else if ($scope.ParentCompanyName.toUpperCase() === "AIG ZEUS" && (data.LOBCode === "" && $scope.isRateLOBRequired && data.MatterId === "0") && data.ApprovalInd !== "D") {
                        bootbox.dialog({
                            message: "LoB or Matter Id is required",
                            title: "LSS",
                        });
                    }
                    else if ($scope.ParentCompanyName.toUpperCase() === "AIG ZEUS" && (data.LOBCode !== "" && $scope.isRateLOBRequired && data.MatterId !== "0") && data.ApprovalInd !== "D") {
                        bootbox.dialog({
                            message: "An invalid combination of data has been entered for one of rate LoB is not required when a Matter Id is entered.",
                            title: "LSS",
                        });
                    }
                    else {
                        data.EffectiveDate = kendo.toString(data.EffectiveDate, "MM/dd/yyyy");
                        data.ExpirationDate = kendo.toString(data.ExpirationDate, "MM/dd/yyyy");
                        if (kendo.parseDate(data.EffectiveDate) > kendo.parseDate(data.ExpirationDate)) {
                            data.ExpirationDate = "12/31/2049";
                        }
                        if (data.EffectiveDate != null) {
                           
                            if ($scope.currentCompanyTypeCode == "D" && (kendo.parseDate(data.EffectiveDate) <= kendo.parseDate(data.ExpirationDate))) {
                                return {
                                    iEnvId: localStorageService.get("userProfileData").EnvId,
                                    loggedInEmpId: localStorageService.get("userProfileData").EmployeeId,
                                    timekeeperDetails: JSON.stringify(data)
                                };
                            }
                            else if (kendo.parseDate(data.EffectiveDate) <= kendo.parseDate(data.ExpirationDate)) {
                                return {
                                    iEnvId: localStorageService.get("userProfileData").EnvId,
                                    loggedInEmpId: localStorageService.get("userProfileData").EmployeeId,
                                    timekeeperDetails: JSON.stringify(data)
                                };
                            }
                            else {
                                bootbox.dialog({
                                    message: "Expiration Date can not be less than the Effective Date.",
                                    title: "Timekeeper Maintenance Entry",
                                });
                            }
                        }
                        else {
                            bootbox.dialog({
                                message: "Please enter valid date in MM/DD/YYYY format.",
                                title: "Division Maintenance Entry",

                            });
                        }
                    }
                }
            }
        },
        requestEnd: function (e) {
            if (e.type == "read" && e.response.TotalRows > 0) {
                $scope.disableSelectAllBtn = false;
                localStorageService.add("cDirty", 'false');
                var grid = $("#theGrid").data("kendoGrid");
                var allRows = grid.items();
                $.each(allRows, function (index, value) {
                    if (grid.dataItem(value).ApprovalInd !== 'N') {
                        $(value).find(".k-checkbox").attr('disabled', true);
                    }
                })
                $scope.closeFilter();
            } else if (e.type === "update") {
                if (e.response.length > 12 && e.response.substring(0, 12) == "NoSuchMatter") {
                    setTimeout(function () {
                        let responceSlit = e.response.split('|');
                        if (responceSlit.length > 1) {
                            let tkRateId = parseInt(responceSlit[1]);
                            let grid = $("#theGrid").data("kendoGrid");
                            let data = grid.dataSource.data();
                            var res = $.grep(data, function (d) {
                                return d.TKRateId == tkRateId;
                            });
                            if (res.length > 0) {
                                var row = grid.tbody.find("tr[data-uid='" + res[0].uid + "']");
                                var rowCells = $("#theGrid").data("kendoGrid").element.find("tr[data-uid=" + res[0].uid + "] td");
                                if (row.length > 0) {
                                    var cell = $(rowCells[7]);
                                    res[0].dirty = true;
                                    cell.addClass("k-dirty-cell");
                                    cell.prepend('<span class="k-dirty"></span>');
                                }
                            }
                        }
                    });
                    localStorageService.add("cDirty", 'true');
                    showLssNotification('', 'Data is not saved! The Matter does not exist.', 'danger');
                } else if (e.response == "MATTER_FIRM_COMBINATION_INVALID") {
                    showLssNotification('', $scope.Labels.Msg2, 'danger');
                } else if (e.response == "INVALID") {
                    showLssNotification('', $scope.Labels.Msg1, 'danger');
                } else {
                    localStorageService.add("cDirty", 'false');
                    $scope.theGrid.dataSource.read();

                    showLssNotification('', 'Data saved successfully', 'success');
                }

            }
        },
        pageSize: $scope.TimekeeperGridOptions.pageable.pageSize,
        serverPaging: true,
        serverFiltering: true,
        schema: {
            data: "TimekeeperInfoList",
            model: {
                id: "TKRateId",
                fields: {
                    RowNumber: { type: "number", editable: false },
                    TKRateId: { editable: false, nullable: true },
                    TKName: { type: "string", editable: false },
                    TKCategoryCode: { type: "string", editable: false },
                    CompanyID: { type: "string", editable: false },
                    CompanyName: { type: "string", editable: false },
                    OfficeID: { type: "string", editable: false },
                    OfficeName: { type: "string", editable: false },
                    FirstName: { type: "string", editable: false },
                    MiddleInitial: { type: "string", editable: false },
                    LastName: { type: "string", editable: false },
                    EmployeeID: { type: "string", editable: false },
                    EmployeeCD: { type: "string", editable: false },
                    DivisionId: { type: "string", editable: true },
                    Division: { type: "string", editable: $scope.DisableDivsion ? false : true },
                    DivisionOfficeId: { type: "string", editable: true },
                    DivisionOfficeName: { type: "string", editable: $scope.DisableDivsion ? false : true },
                    HourlyRate: { type: "number", editable: true },
                    ApprovalInd: { type: "string", editable: true },
                    ApprovalDate: { type: "string", editable: false },
                    LOBCode: { type: "string", editable: true },
                    LOBDescription: { type: "string", editable: false },
                    FOLOB: { type: "string", editable: false },
                    MatterId: { type: "string", editable: true },
                    EffectiveDate: { type: "date", editable: true },
                    ExpirationDate: { type: "date", editable: true },
                    CurrencyCode: { type: "string", editable: false },
                    CultureName: { type: "string", editable: false },
                    DeclineNotes: { type: "string", editable: true },
                    AllowEditDeclinedRate: { type: "string", editable: false }
                }
            },
            total: "TotalRows"
        }
    });

    $("#theGrid").on("click", ".k-grid-approve", function (e) {
        if ($scope.CountSelection === 0) {
            showLssMessage("", "Select at least one unapproved timekeeper rate to perform this action");
            return false;
        }
        e.preventDefault();
        e.stopPropagation();
        var rowsSelected = false;
        var grid = $("#theGrid").data("kendoGrid");
        var allRows = grid.items();
        $.each(allRows, function (index, value) {
            if (value.className.toLowerCase().endsWith('k-state-selected') && grid.dataItem(value).ApprovalInd === 'N') {
                rowsSelected = true;
                var effDate = kendo.parseDate(grid.dataItem(value).EffectiveDate);
                effDate = kendo.toString(effDate, "MM-dd-yyyy");
                var expDate = kendo.parseDate(grid.dataItem(value).ExpirationDate);
                expDate = kendo.toString(expDate, "MM-dd-yyyy");

                $.ajax({
                    url: updateTKDetailsAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        loggedInEmpId: localStorageService.get("userProfileData").EmployeeId,
                        timekeeperDetails: JSON.stringify({
                            TKRateId: grid.dataItem(value).TKRateId,
                            DivisionId: grid.dataItem(value).DivisionId,
                            DivisionOfficeId: grid.dataItem(value).DivisionOfficeId,
                            LOBCode: grid.dataItem(value).LOBCode,
                            MatterId: grid.dataItem(value).MatterId,
                            HourlyRate: grid.dataItem(value).HourlyRate,
                            EffectiveDate: effDate,
                            ApprovalInd: "Y",
                            TKCategoryCode: grid.dataItem(value).TKCategoryCode,
                            EmployeeID: grid.dataItem(value).EmployeeID,
                            FOLOBId: grid.dataItem(value).FOLOBId,
                            OfficeID: grid.dataItem(value).OfficeID,
                            DeclineNotes: grid.dataItem(value).DeclineNotes,
                            ExpirationDate: expDate,
                            RowNumber: grid.dataItem(value).RowNumber,
                            TKName: grid.dataItem(value).TKName,
                            CompanyID: grid.dataItem(value).CompanyID,
                            CompanyName: grid.dataItem(value).CompanyName,
                            OfficeName: grid.dataItem(value).OfficeName,
                            FirstName: grid.dataItem(value).FirstName,
                            MiddleInitial: grid.dataItem(value).MiddleInitial,
                            LastName: grid.dataItem(value).LastName,
                            EmployeeCD: grid.dataItem(value).EmployeeCD,
                            Division: grid.dataItem(value).Division,
                            DivisionOfficeName: grid.dataItem(value).DivisionOfficeName,
                            ApprovalDate: grid.dataItem(value).ApprovalDate,
                            ApprovalBy: grid.dataItem(value).ApprovalBy,
                            LOBDescription: grid.dataItem(value).LOBDescription,
                            FOLOB: grid.dataItem(value).FOLOB,
                            CurrencyCode: grid.dataItem(value).CurrencyCode,
                            CultureName: grid.dataItem(value).CultureName
                        })
                    },
                    async: false,
                    success: function () {
                        showLssNotification('', 'Data saved successfully', 'success');
                    }
                });
            }
        });

        if (rowsSelected) {
            $scope.theGrid.dataSource.page(1);
        }
    });

    $("#theGrid").on("click", ".k-grid-decline", function (e) {
        if ($scope.CountSelection === 0) {
            showLssMessage("", "Select at least one unapproved timekeeper rate to perform this action");
            return false;
        }
        e.preventDefault();
        e.stopPropagation();
        $scope.BulkDeclineClicked = true;
        $scope.textAreaTextLenght = 0;
        var noRowsSelected = true;

        var grid = $("#theGrid").data("kendoGrid");
        var allRows = grid.items();
        $.each(allRows, function (index, value) {
            if (value.className.toLowerCase().endsWith('k-state-selected') && grid.dataItem(value).ApprovalInd === 'N') {
                noRowsSelected = false;
            }
        });

        if (noRowsSelected) {
            $scope.BulkDeclineClicked = false;
            return;
        }

        $.ajax({
            url: getDeclineNotesDefaultCommentsAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                EmpId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            success: function (result) {
                $scope.DeclineNotes = result;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }

            }
        });
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        var addDeclineNotes = $('#AddDeclineNotes');
        var declineNotesTextArea = addDeclineNotes.find('#DeclineNotesTextArea');
        declineNotesTextArea[0].value = "";
        addDeclineNotes.modal('show');
        $scope.declineNotesTextArea = typeof $scope.declineNotesTextArea == 'undefined' ? null : $scope.declineNotesTextArea;
    });


    $("#theGrid").on("mousedown", ".k-grid-cancel-changes", function (e) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            e.preventDefault();
            e.stopPropagation();
            bootbox.dialog({
                message: "Do you want to exit without saving?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $('#theGrid').data("kendoGrid").cancelChanges();
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
    });

    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var field = $scope.GetGridFieldName(fValue['field']);
                    var value = fValue['value'];
                    if (field == "effective_dt") {
                        value = kendo.toString(kendo.parseDate(value, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                    }

                    gridFilter.push({ field: field, operators: fValue['operator'], value: value });
                });
            }
        }
        return gridFilter;
    }


    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'CompanyName':
                return 'company_name';
            case 'OfficeName':
                return 'office_name';
            case 'Division':
                return 'division';
            case 'DivisionOfficeName':
                return 'division_office';
            case 'LOBCode':
                return 'line_of_business_desc';
            case 'MatterId':
                return 'matter_id';
            case 'TKName':
                return 'timekeeper_name';
            case 'EmployeeCD':
                return 'employee_cd';
            case 'HourlyRate':
                return 'hourly_rate';
            case 'EffectiveDate':
                return 'effective_dt';
            case 'ApprovalInd':
                return 'approval_ind';
            case 'TKCategoryCode':
                return 'timekeeper_category_cd';
        }
    }
    $scope.TimekeeperGridOptions.autoBind = false;
    $scope.TimekeeperGridOptions.selectable = true;
    $scope.TimekeeperGridOptions.editable = true;

    $scope.TimekeeperGridOptions.detailExpand = function (e) {
        if ($scope.expandedRow != null && $scope.expandedRow[0] != e.masterRow[0]) {
            $scope.theGrid.collapseRow($scope.expandedRow);
        }
        $scope.expandedRow = e.masterRow;
        $scope.TKApprovalIndicator = e.sender.dataItem($scope.expandedRow).ApprovalInd;
        $scope.Data.ExpirationDate = kendo.toString((e.sender.dataItem($scope.expandedRow)).ExpirationDate, "MM/dd/yyyy");
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $(".AppIndicator" + $scope.TKApprovalIndicator + e.sender.dataItem($scope.expandedRow).TKRateId).prop('checked', true);
        $scope.initialAppIndVal = $(".AppIndicator" + $scope.TKApprovalIndicator + e.sender.dataItem($scope.expandedRow).TKRateId);
        $scope.initialTKApprovalInd = $scope.TKApprovalIndicator;
    };

    $scope.TimekeeperGridOptions.detailInit = function (e) {
        $scope.FirmRowNumber = e.data.RowNumber;
        if (!$scope.hasDeclineNotes) {
            $scope.detailLawFirmId = e.data.CompanyID;
            $scope.detailOfficeId = e.data.OfficeID;
            $scope.detailEmployeeId = e.data.EmployeeID;

            if ($scope.detailOfficeId != 0) {
                $.ajax({
                    url: IsLawFirmEditDisabledAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        officeId: $scope.detailOfficeId,
                    },
                    async: false,
                    success: function (response) {
                        $scope.DisableLawFirmEdit = response;
                        if ($scope.currentCompanyTypeCode == "L")
                            $scope.DisableFirmStatus = true;
                        else {
                            $scope.DisableFirmStatus = response;
                        }

                        if ($scope.currentCompanyTypeCode == "L" && $scope.ParentCompanyName == "Florida Peninsula") {

                            $scope.DisableLFirm = true;
                            $scope.RequiredFields.TemplateLFLawFirm = false;
                            $scope.RequiredFields.TemplateLFAddr1 = false;
                            $scope.RequiredFields.TemplateLFCity = false;
                            $scope.RequiredFields.TemplateLFCountry = false;
                            $scope.RequiredFields.TemplateLFState = false;
                            $scope.RequiredFields.TemplateLFPost = false;
                            $scope.RequiredFields.TemplateOfficeTaxId = false;
                        }
                        else {
                            $scope.DisableLFirm = response;
                        }

                        if ($scope.currentCompanyTypeCode == "L" && $scope.ParentCompanyName == "Progressive") {
                            $scope.DisableLFirm = true;
                        }
                        else {
                            $scope.DisableLFirm = response;
                        }
                    }
                });
            }
            else {
                $scope.DisableLawFirmEdit = false;
                $scope.DisableFirmStatus = false;
            }

            $scope.onSelectTimeKeeper = function (e) {
                localStorageService.add("cDirty", 'false');
                if (localStorageService.get("cDirty") == 'true') {
                    e.preventDefault();
                    e.stopPropagation();
                    bootbox.dialog({
                        message: "Do you want to exit without saving?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $("#tTimeKeeper").click();
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }
            }

            $scope.onSelectLawfirm = function (e) {
                localStorageService.add("cDirty", 'false');

                $scope.MelissaAutoComplete("LAWFIRM");
                if (localStorageService.get("cDirty") == 'true') {
                    e.preventDefault();
                    e.stopPropagation();
                    bootbox.dialog({
                        message: "Do you want to exit without saving?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $("#tLawfirm").click();
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }
            }

            $scope.onSelectOffice = function (e) {
                localStorageService.add("cDirty", 'false');

                $scope.MelissaAutoComplete("LAWFIRM_OFFICE");
                if (localStorageService.get("cDirty") == 'true') {
                    e.preventDefault();
                    e.stopPropagation();
                    bootbox.dialog({
                        message: "Do you want to exit without saving?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $("#tOffice").click();
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }
            }

            $scope.onSelectEmployee = function (e) {
                localStorageService.add("cDirty", 'false');
                if (localStorageService.get("cDirty") == 'true') {
                    e.preventDefault();
                    e.stopPropagation();
                    bootbox.dialog({
                        message: "Do you want to exit without saving?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $("UpdateEmployeeTab").click();
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }

            }
            $scope.timekeeperDetailTimekeeperSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        $scope.Data.ExpirationDate = kendo.toString(e.data.ExpirationDate, "MM/dd/yyyy");
                        options.success([
                            {
                                CompanyID: e.data.CompanyID,
                                DivisionID: e.data.DivisionId,
                                DivisionOfficeID: e.data.DivisionOfficeId,
                                LobCD: e.data.LOBCode,
                                MatterID: e.data.MatterId,
                                HourlyRate: e.data.HourlyRate,
                                EffectiveDate: kendo.toString(e.data.EffectiveDate, "MM/dd/yyyy"),
                                ExpirationDate: kendo.toString(e.data.ExpirationDate, "MM/dd/yyyy"),
                                ApprovalIndicator: e.data.ApprovalInd,
                                TimekeeperCategoryCode: e.data.TKCategoryCode,
                                TimekeeperEmployeeID: e.data.EmployeeID,
                                TKName: e.data.TKName,
                                EmployeeCD: e.data.EmployeeCD,
                                FOLOBCd: e.data.FOLOBId,
                                FirmOfficeId: e.data.OfficeID,
                                FirmOfficeName: e.data.OfficeName,
                                DeclineNotes: e.data.DeclineNotes,
                                RateID: e.data.TKRateId,
                                ApprovalBy: e.data.ApprovalBy,
                                ApprovalDate: kendo.toString(e.data.ApprovalDate, "MM/dd/yyyy"),
                            }]);
                    },
                    update: function (options) {
                        var effDate = kendo.parseDate(options.data.EffectiveDate);
                        options.data.EffectiveDate = kendo.toString(effDate, "MM-dd-yyyy");
                        var effDateval = options.data.EffectiveDate;
                        options.data.ExpirationDate = kendo.toString(kendo.parseDate(options.data.ExpirationDate), "MM-dd-yyyy");

                        options.data.DeclineNotes = typeof $scope.declineNotesTextArea == 'undefined' ? null : $scope.declineNotesTextArea;

                        if (options.data.DeclineNotes === null) {
                            options.data.DeclineNotes = "";
                        }

                        if (typeof $scope.rateLOBTypeCtrl.dataItem() === 'undefined') {
                            options.data.FOLOBCd = -1;
                        }
                        else {
                            options.data.FOLOBCd = $scope.rateLOBTypeCtrl.dataItem().LawFirmLOBTypeId;
                        }
                        options.data.TimekeeperCategoryCode = $scope.rateTKCatCodeCtrl.dataItem().TimekeeperCategoryCode;
                        options.data.DivisionOfficeID = $('#rateDivisionOffice').data("kendoComboBox").value() == '' ? 0 : $('#rateDivisionOffice').data("kendoComboBox").value();
                        options.data.ApprovalIndicator = $scope.TKApprovalIndicator;
                        if ($scope.IsWrongCombination) {
                            $scope.newDivisionID = 0;
                            options.data.DivisionOfficeID = 0;
                            $scope.newLOB = 0;
                        }
                        else {
                            options.data.MatterID = $('#rateMatterID')[0].value;
                        }
                        if (effDateval != null || effDateval != undefined) {
                            $.ajax({
                                url: updateTKDetailsAPI,
                                data: {
                                    iEnvId: localStorageService.get("userProfileData").EnvId,
                                    loggedInEmpId: localStorageService.get("userProfileData").EmployeeId,
                                    timekeeperDetails: JSON.stringify({
                                        TKRateId: options.data.RateID,
                                        DivisionId: $scope.newDivisionID || 0,
                                        DivisionOfficeId: options.data.DivisionOfficeID || 0,
                                        LOBCode: $scope.newLOB || '',
                                        MatterId: options.data.MatterID,
                                        HourlyRate: options.data.HourlyRate,
                                        EffectiveDate: options.data.EffectiveDate,
                                        ApprovalInd: options.data.ApprovalIndicator,
                                        TKCategoryCode: options.data.TimekeeperCategoryCode,
                                        EmployeeID: options.data.TimekeeperEmployeeID,
                                        FOLOBId: options.data.FOLOBCd,
                                        OfficeID: options.data.FirmOfficeId,
                                        DeclineNotes: options.data.DeclineNotes,
                                        ExpirationDate: options.data.ExpirationDate
                                    })
                                },
                                async: false,
                                success: function () {
                                    localStorageService.add("cDirty", 'false');
                                    showLssNotification('', 'Data saved successfully', 'success');
                                    $scope.loadGrid();
                                }
                            });
                        }
                        else {
                            bootbox.dialog({
                                message: "Please enter valid date in MM/DD/YYYY format.",
                                title: "Division Maintenance Entry",

                            });
                        }
                    },
                    destroy: function (options) {
                        if (!$scope.isDeleteQuestionDisplayed) {
                            $scope.isDeleteQuestionDisplayed = true;
                            bootbox.dialog({
                                message: $scope.Labels.DialogDeleteQuestion,
                                title: $scope.Labels.Title,
                                buttons: {
                                    Yes: {
                                        label: $scope.Labels.Yes,
                                        callback: function () {
                                            $scope.isDeleteQuestionDisplayed = false;
                                            $.ajax({
                                                url: deleteTKDetailsAPI,
                                                data: {
                                                    sEnvID: localStorageService.get("userProfileData").EnvId,
                                                    sTKRateId: options.data.RateID,
                                                    sOfficeName: options.data.FirmOfficeName,
                                                    employeeId: localStorageService.get("userProfileData").EmployeeId
                                                },
                                                async: false,
                                                success: function (result) {
                                                    showLssNotification('', 'Data deleted successfully', 'success');
                                                    $scope.loadGrid();
                                                }
                                            });
                                        }
                                    },
                                    No: {
                                        label: $scope.Labels.No,
                                        callback: function () {
                                            $scope.isDeleteQuestionDisplayed = false;
                                            $scope.listViewTimekeeper.dataSource.read();
                                            $scope.listViewTimekeeper.edit($scope.listViewTimekeeper.element.children().first());
                                        }
                                    }
                                }
                            });
                        }
                    }
                },
                schema: {
                    model: {
                        id: "RateID",
                        fields: {
                            CompanyID: { type: "string" },
                            DivisionID: { type: "string" },
                            DivisionOfficeID: {
                                type: "string",
                                validation: {
                                    required: true,
                                    rateofficecombobox: function (input) {
                                        if (input.is("[id='rateofficecombobox']") && input[0].value == "Selection required ") {
                                            input.attr("k-invalid-msg", $scope.Labels.ValidationTkCatCdReq);
                                            return false;
                                        }

                                        return true;
                                    }
                                }
                            }
                            ,

                            LobCD: {
                                type: "string",
                                validation: {
                                    required: true,
                                    lawFirmvalidation: function (input) {
                                        if (input.is("[id='rateLawFirmComboBox']") && input[0].value === "0") {
                                            input.attr("k-invalid-msg", $scope.Labels.ValidationSelectionReq);
                                            return false;
                                        }

                                        return true;
                                    }
                                }
                            },
                            MatterID: { type: "number" },
                            HourlyRate: { type: "number" },
                            EffectiveDate: {
                                type: "string",
                                validation: {
                                    required: true,
                                    effectivedatevalidation: function (input) {
                                        if (input.is("[name='rateEffectiveDate']") && input[0].value === "") {
                                            input.attr("k-effectivedatevalidation-msg", $scope.Labels.ValidationEffDtReq);
                                            return false;
                                        }

                                        return true;
                                    }
                                }
                            },
                            ApprovalIndicator: { type: "string" },
                            TimekeeperCategoryCode: {
                                type: "string",
                                validation: {
                                    required: true,
                                    tkcatvalidation: function (input) {
                                        if (input.is("[id='rateTKCategoryCode']") && input[0].value === "") {
                                            input.attr("k-invalid-msg", $scope.Labels.ValidationTkCatCdReq);
                                            return false;
                                        }
                                        return true;
                                    }
                                }
                            },
                            TimekeeperEmployeeID: { type: "string" },
                            TKName: { type: "string" },
                            EmployeeCD: { type: "string" },
                            FOLOBCd: { type: "string", },
                            FirmOfficeId: { type: "string" },
                            FirmOfficeName: { type: "string" },
                            DeclineNotes: { type: "string" },
                            RateID: { editable: false, nullable: true }
                        }
                    }
                }
            });

            $scope.lawfirmDetailCompanySource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        options.success([]);
                    },
                    update: function (options) {
                        var ctrl = $("#lawfirmByDivision").data("kendoMultiSelect").value();
                        var lawfirmTypeCtrl2 = $(".lawfirmType").find('select').data("kendoComboBox").text();
                        //options.data.LFBYDIV = $scope.showLFByDiv && $(".lawfirmType").find('select').data("kendoComboBox").text().toUpperCase() == 'NON-PANEL' ? ctrl.join(';') == "" ? '0' : ctrl.join(';') : '0';
                        if (($scope.showLFByDiv && lawfirmTypeCtrl2.toUpperCase() == 'NON-PANEL') || ($scope.showLFByDiv && lawfirmTypeCtrl2 == 'Client' && $scope.ParentCompanyName == 'Crawford'))
                            options.data.LFBYDIV = ctrl.join(';') == "" ? '0' : ctrl.join(';');
                        else
                            options.data.LFBYDIV = '0';
                        options.data.LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                        if (options.data.Guidelinces) {
                            options.data.Guidelinces = 'Y';
                        }
                        else {
                            options.data.Guidelinces = 'N';
                        }
                        options.data.LawfirmTypeId = $('#lawfirmType').data("kendoComboBox").value() || "0";
                        options.data.Locale_id = options.data.LocaleId;
                        options.data.LawLocaleId = options.data.LocaleId;
                        options.data.Locale_id = (options.data.Locale_id || '') == "" ? "1" : options.data.Locale_id;
                        options.data.LawLocaleId = (options.data.LawLocaleId || '') == "" ? "1" : options.data.LawLocaleId;
                        options.data.StateId = $scope.stateCtrl.dataItem($scope.stateCtrl.selectedIndex).StateId;
                        options.data.StateCode = $scope.stateCtrl.dataItem($scope.stateCtrl.selectedIndex).StateCd;

                        if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                            options.data.AddressVerifiedByMelissa = true;
                        }
                        else {
                            options.data.AddressVerifiedByMelissa = false;
                        }
                        options.data.Addr1 = $("#LFAddr1").val();
                        options.data.Addr2 = $("#LFAddr2").val();
                        options.data.Addr3 = $("#LFAddr3").val();

                        var SelectedLFCertiItems = $('#FirmCertitems_' + options.data.FirmRNo).data('kendoMultiSelect').value();
                        options.data.LawFirmCertData = [];
                        for (var i = 0; i < SelectedLFCertiItems.length; i++) {
                            var ValTK = "" + SelectedLFCertiItems[i];
                            options.data.LawFirmCertData.push({ LawFirmCertificationID: ValTK })
                        }

                        $.ajax({
                            url: updateLawFirmAPI,
                            data: { iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, Lawfirm: JSON.stringify(options.data) },
                            dataType: "json",
                            success: function (result) {
                                if (result === "False") {
                                    showLssMessage($scope.LabelsLF.ErrorTitle, $scope.LabelsLF.lawFirmNameAlreadyExistsDivision);
                                    return;
                                }
                                localStorageService.add("cDirty", 'false');
                                showLssNotification('', 'Data saved successfully', 'success');
                                $scope.loadGrid();
                            }
                        });
                    }
                },
                schema: {
                    model: {
                        id: "LawfirmID",
                        fields: {
                            LawfirmID: { editable: false, nullable: true },
                            Lawfirm: "Lawfirm",
                            City: "City",
                            StateId: { type: "string" },
                            StateCode: {
                                type: "string",
                                validation: {
                                    required: true,
                                    statevalidation: function (input) {
                                        if (input.is("[name='stateCtrl']") && input[0].value === "" && input[0].textContent !== $scope.Labels.ValidationNoValidStates) {
                                            input.attr("data-statevalidation-msg", $scope.Labels.ValidationSelectionReq);
                                            return false;
                                        }

                                        return true;
                                    }
                                }
                            },
                            Addr1: { type: "string" },
                            Addr2: { type: "string" },
                            Addr3: { type: "string" },
                            PostalCode: { type: "string" },
                            CountryCode: { type: "string" },
                            Status: { type: "string" },
                            PayType: { type: "string" },
                            WebSite: { type: "string" },
                            Email: { type: "string" },
                            LawfirmTypeId: { type: "string" },
                            LawfirmTypeDesc: { type: "string" },
                            ServiceArea: { type: "string" },
                            EBillOnly: { type: "boolean" },
                            SubmitEBill: { type: "boolean" },
                            TrainingCaseMngmnt: { type: "boolean" },
                            MHRating: { type: "string" },
                            NationalCounsel: { type: "boolean" },
                            ByPassAnalysis: { type: "boolean" },
                            Culture: { type: "string" },
                            Guidelinces: { type: "boolean" },
                            TaxID: { type: "string" },
                            CurrencyCode: { type: "string" },
                            EmailImageLoc: { type: "string" },
                            CaseMangmnt: { type: "string" },
                            LawLocaleId: { type: "string" },
                            AddressVerifiedByMelissa: { type: "boolean" }
                        }
                    }
                }
            });
            var timekeeperDetailOfficeDataSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        options.success([]);
                    },
                    update: function (options) {
                        if (typeof options.data.Status === 'undefined') {
                            options.data.Status = $scope.listViewOffice.options.dataSource.data()[0].Status;
                        }
                        options.data.LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                        options.data.StateId = $scope.stateOfficeCtrl.dataItem($scope.stateOfficeCtrl.selectedIndex).StateId;
                        options.data.StateCode = $scope.stateOfficeCtrl.dataItem($scope.stateOfficeCtrl.selectedIndex).StateCd;

                        if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                            options.data.AddressVerifiedByMelissa = true;
                        }
                        else {
                            options.data.AddressVerifiedByMelissa = false;
                        }
                        options.data.Addr1 = $("#officeAddr1").val();
                        options.data.Addr2 = $("#officeAddr2").val();
                        options.data.Addr3 = $("#officeAddr3").val();

                        $.ajax({
                            url: updateLawFirmOfficeAPI,
                            data: { iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmOffice: JSON.stringify(options.data) },
                            dataType: "json",
                            success: function (result) {
                                if (result === "False") {
                                    showLssMessage($scope.LabelsLF.ErrorTitle, $scope.LabelsLF.OfficeNameAlreadyExistsDivision);
                                    return;
                                }
                                localStorageService.add("cDirty", 'false');
                                showLssNotification('', 'Data saved successfully', 'success');
                                $scope.loadGrid();
                            }
                        });
                    }
                },
                schema: {
                    model: {
                        id: "OfficeID",
                        fields: {
                            Office: { type: "string" },
                            City: { type: "string" },
                            StateId: { type: "string" },
                            StateCode: {
                                type: "string",
                                validation: {
                                    required: true,
                                    statevalidation: function (input) {
                                        if (input.is("[name='state']") && input[0].value === "" && input[0].textContent !== $scope.Labels.ValidationNoValidStates) {
                                            input.attr("data-statevalidation-msg", $scope.Labels.ValidationSelectionReq);
                                            return false;
                                        }

                                        return true;
                                    }
                                }
                            },
                            Addr1: { type: "string" },
                            Addr2: { type: "string" },
                            Addr3: { type: "string" },
                            PostalCode: { type: "string" },
                            CountryCode: { type: "string" },
                            OfficeCode: { type: "string" },
                            StatusOffice: "Status",
                            Phone: { type: "string" },
                            Tollfree: { type: "string" },
                            Fax: { type: "string" },
                            PrimaryContact: { type: "string" },
                            PrimaryContactId: { type: "string" },
                            BillingContact: { type: "string" },
                            BillingContactId: { type: "string" },
                            Email: { type: "string" },
                            AdditionalContact: { type: "string" },
                            AdditionalContactId: { type: "string" },
                            FirmtaxId: { type: "string" },
                            AccountNo: { type: "string" },
                            CompanyID: { type: "string" },
                            FirmStatusCd: { type: "string" },
                            AllLFOfficesUpdate: { type: "string" },
                            OfficeID: { editable: false, nullable: true },
                            OfficeTypeCD: { type: "string" },
                            RelatedOfficeID: { type: "string" },
                            TransitRoutingNo: { type: "string" },
                            AddressVerifiedByMelissa: { type: "boolean" }
                        }
                    }
                }
            });

            var timekeeperDetailEmployeeDataSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        options.success([]);
                    },
                    update: function (options) {
                        $scope.currentOfficeID = options.data.OfficeID;
                        $scope.currentEmployeeID = options.data.EmployeeID;
                        options.data.LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                        options.data.UserID = $("#UserID").val();
                        options.data.LocaleId = options.data.LocaleId == "" ? "1" : options.data.LocaleId;
                        var adDate = kendo.parseDate(options.data.BarAdmittanceDate);
                        options.data.BarAdmittanceDate = kendo.toString(adDate, "MM-dd-yyyy");
                        options.data.YearsOfExperience = options.data.YearsOfExperience == "" ? "0" : options.data.YearsOfExperience;
                        options.data.EmpGenderID = $('#EmployeeGender_' + options.data.EmployeeID).data("kendoComboBox").value();
                        options.data.EmpGenderDesc = $('#EmployeeGender_' + options.data.EmployeeID).data("kendoComboBox").text();
                        options.data.EmpEthnicityID = $('#EmployeeEthnicity_' + options.data.EmployeeID).data("kendoComboBox").value();
                        options.data.EmpEthnicityDesc = $('#EmployeeEthnicity_' + options.data.EmployeeID).data("kendoComboBox").text();

                        var SelectedOtherTKItems = $('#EmpOtherTkitems_' + options.data.EmployeeRNo).data('kendoMultiSelect').value();
                        options.data.EmpOtherTkData = [];
                        for (var i = 0; i < SelectedOtherTKItems.length; i++) {
                            var ValTK = "" + SelectedOtherTKItems[i];
                            options.data.EmpOtherTkData.push({ EmpOtherTkID: ValTK })
                        }

                        $.ajax({
                            url: updateLawFirmEmployeeAPI,
                            data: { iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmEmployee: JSON.stringify(options.data) },
                            dataType: "json",
                            success: function (result) {
                                localStorageService.add("cDirty", 'false');
                                if (result === "-4") {
                                    showLssMessage($scope.LabelsLF.ErrorTitle, $scope.LabelsLF.Msg3);
                                    return;
                                }
                                if (result === "-1") {
                                    showLssMessage($scope.LabelsLF.ErrorTitle, $scope.LabelsLF.Msg7);
                                    return;
                                }
                                showLssNotification('', 'Data saved successfully', 'success');
                                $scope.loadGrid();
                            }
                        });
                    }
                },
                schema: {
                    model: {
                        id: "EmployeeID",
                        fields: {
                            FirstName: { type: "string" },
                            MidInitial: { type: "string" },
                            LastName: { type: "string" },
                            UserID: { type: "string" },
                            TimekeeperInit: { type: "string" },
                            Title: { type: "string" },
                            EmpStatus: { type: "string" },
                            UserGroupCode: { type: "string" },
                            Phone: { type: "string" },
                            CellPhone: { type: "string" },
                            Fax: { type: "string" },
                            CatgCode: { type: "string" },
                            PrimaryContact: {
                                type: "string",
                                defaultValue: 'N'
                            },
                            Email: { type: "string" },
                            Culture: { type: "string" },
                            BillingContact: {
                                type: "string",
                                defaultValue: 'N'
                            },
                            CompanyID: { type: "string" },
                            EmpCode: { type: "string" },
                            EmployeeID: { editable: false, nullable: true },
                            EmpManagerID: { type: "string" },
                            OfficeID: { type: "string" },
                            LoginStatusCode: { type: "string" },
                            UserIDBO: { type: "string" },
                            PasswordBO: { type: "string" },
                            ResetPWD: {
                                type: "string",
                                defaultValue: 'N'
                            },
                            LocaleId: { type: "number" },
                            BarAdmittanceDate: {
                                type: "date"
                            },
                            YearsOfExperience: {
                                type: "number"
                            },
                        }
                    }
                }
            });

            $.ajax({
                url: getTimekeeperDetailsAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    sLawFirm: e.data.CompanyID,
                    sOffice: e.data.OfficeID,
                    sEmployeeNumber: e.data.EmployeeID
                },
                async: false,
                success: function (xhr, status) {
                    $scope.lawfirmDetailCompanySource.data(xhr.CompanyData);
                    if (typeof $scope.lawfirmDetailCompanySource.at(0).Guidelinces !== 'undefined') {
                        if ($scope.lawfirmDetailCompanySource.at(0).Guidelinces === 'N') {
                            $scope.lawfirmDetailCompanySource.at(0).Guidelinces = false;
                        }
                        else {
                            $scope.lawfirmDetailCompanySource.at(0).Guidelinces = true;
                        }
                    }
                    $scope.BarAdmittanceDate = kendo.toString(kendo.parseDate(xhr.EmployeeData[0].BarAdmittanceDate), 'MM/dd/yyyy');
                    timekeeperDetailOfficeDataSource.data(xhr.OfficeData);
                    timekeeperDetailEmployeeDataSource.data(xhr.EmployeeData);
                },
                error: function (xhr, status) {

                }
            });

            $scope.timekeeperDetails.EmployeeName = ' - ' + e.data.TKName;
            $scope.timekeeperDetails.CompanyName = ' - ' + e.data.CompanyName;
            $scope.timekeeperDetails.OfficeName = ' - ' + e.data.OfficeName;
            $scope.collapsedLawfirmListView = $scope.listViewLawFirm;
            $scope.collapsedOfficeListView = $scope.listViewOffice;
            $scope.collapsedEmployeeListView = $scope.listViewEmployee;
            $scope.collapsedTimekeeperListView = $scope.listViewTimekeeper;
            $scope.listViewTimekeeper = e.detailRow.find(".timekeeper-details").data("kendoListView");
            $scope.listViewTimekeeper.setDataSource($scope.timekeeperDetailTimekeeperSource);
            $scope.showValApproval = $scope.timekeeperDetailTimekeeperSource._data[0].ApprovalIndicator;
            $scope.listViewTimekeeper.bind("edit", $scope.rateListViewOnEdit);
            $scope.listViewTimekeeper.edit($scope.listViewTimekeeper.element.children().first());
            $scope.listViewLawFirm = e.detailRow.find(".lawfirm-details").data("kendoListView");
            timekeeperDetailEmployeeDataSource.data().at(0).EmployeeRNo = $scope.FirmRowNumber;
            $scope.lawfirmDetailCompanySource.data().at(0).FirmRNo = $scope.FirmRowNumber;
            $scope.listViewLawFirm.setDataSource($scope.lawfirmDetailCompanySource);
            $scope.listViewLawFirm.bind("dataBound", $scope.lawFirmListViewDataBound);
            $scope.listViewLawFirm.bind("edit", $scope.lawFirmListViewOnEdit);
            $scope.listViewLawFirm.bind("cancel", function (e) {
                e.preventDefault();
                localStorageService.add("cDirty", 'false');
                if (localStorageService.get("cDirty") == 'true') {
                    bootbox.dialog({
                        message: "Do you want to exit without saving?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $('.tab-details').data("kendoTabStrip").select(0);
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }
                else {
                    localStorageService.add("cDirty", 'false');
                    $('.tab-details').data("kendoTabStrip").select(0);
                }
            });
            $scope.listViewLawFirm.edit($scope.listViewLawFirm.element.children().first());
            $scope.listViewOffice = e.detailRow.find(".office-details").data("kendoListView");
            $scope.listViewOffice.setDataSource(timekeeperDetailOfficeDataSource);
            $scope.listViewOffice.bind("edit", $scope.officeListViewOnEdit);
            $scope.listViewOffice.bind("cancel", function (e) {
                e.preventDefault();
                localStorageService.add("cDirty", 'false');
                if (localStorageService.get("cDirty") == 'true') {
                    bootbox.dialog({
                        message: "Do you want to exit without saving?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $('.tab-details').data("kendoTabStrip").select(0);
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }
                else {
                    localStorageService.add("cDirty", 'false');
                    $('.tab-details').data("kendoTabStrip").select(0);
                }
            });

            $scope.listViewOffice.edit($scope.listViewOffice.element.children().first());
            $scope.listViewEmployee = e.detailRow.find(".employee-details").data("kendoListView");
            $scope.listViewEmployee.setDataSource(timekeeperDetailEmployeeDataSource);
            $scope.listViewEmployee.bind("edit", $scope.employeeListViewOnEdit);
            $('#UpdateEmployeeTab').bind("click", function () {
                setTimeout(function () {
                    $(window).trigger('resize');
                }, 1000);
            });
            $scope.listViewEmployee.bind("cancel", function (e) {
                e.preventDefault();
                localStorageService.add("cDirty", 'false');
                if (localStorageService.get("cDirty") == 'true') {
                    bootbox.dialog({
                        message: "Do you want to exit without saving?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $('.tab-details').data("kendoTabStrip").select(0);
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }
                else {
                    localStorageService.add("cDirty", 'false');
                    $('.tab-details').data("kendoTabStrip").select(0);
                }
            });
            $scope.listViewEmployee.bind("dataBound", $scope.employeeListViewDataBound);
            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
            $scope.tabStripLaw = e.detailRow.find(".tab-details").data("kendoTabStrip");
            $scope.tabStripLaw.bind("select", $scope.onTabSelect);
        }
    };

    $scope.TimekeeperGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSSSetTimekeeerRatesGridExport', 'theGrid');
        var dataSource = this.dataSource;
        this.element.find('tr.k-master-row').each(function () {
            var row = $(this);
            row.find('.k-hierarchy-cell a').hide();
        });

        $('#theGrid').on('click', function (event) {
            if (event.target.className == "declined") {
                event.preventDefault();
                DisplayDeclinedMessage();
            }
        });

        $('select.declined').on('focus mousedown', function (e) {
            if (e.currentTarget.className == "declined") {
                e.preventDefault();
                DisplayDeclinedMessage();
            }
        });
    };

    $scope.TimekeeperGridOptions.change = function (arg) {
        var previousSelect = $('.selectedRowLink').removeClass('selectedRowLink');
        if (typeof previousSelect !== 'undefined' && previousSelect.length > 0 && typeof previousSelect[0].style.color !== 'undefined') {
            previousSelect[0].style.color = "#337ab7";
        }
        var gridSelect = $scope.theGrid.select().find('#rowNumberLink').addClass('selectedRowLink');
        if (typeof gridSelect !== 'undefined' && gridSelect.length > 0 && typeof gridSelect[0].style.color !== 'undefined') {
            gridSelect[0].style.color = "#fff";
        }
    };

    $scope.TimekeeperGridOptions.toolbar = [
        {
            name: "save", text: $scope.Labels.TkRateSaveChanges, imageClass: "fa fa-floppy-o"
        },
        {
            name: "cancel", text: $scope.Labels.TkRateCancelChanges, imageClass: "fa fa-ban"
        },
        {
            name: "approve", text: "Approve Changes", imageClass: "fa fa-check"
        },
        {
            name: "decline", text: "Decline Changes", imageClass: "fa fa-ban"
        }
    ];

    $scope.TimekeeperGridOptions.columns = [
        {
            field: "Checkbox",
            filterable: false,
            template: kendo.template($("#selecttemplate").html()), width: '30px', headerTemplate: '<i class="mdi mdicolor1 mdi-18px mdi-select"></i>'
        },
        {
            field: "RowNumber",
            title: $scope.Labels.TKR_Number,
            filterable: false,
            template: '#if (ApprovalInd==\'D\') {##:RowNumber# <a href="\\#" onclick="OnClickDeclineNotes(#:TKRateId#,event); return false;" title="' + $scope.Labels.DeclineTemplate + '"><span class="glyphicon glyphicon-list-alt"></span></a>#} else {#<a href="\\#" id="rowNumberLink" onclick="OnClickDetails(event); return false;">#:RowNumber#</a>#}#'
            , minScreenWidth: tabletWidth, width: "7.7%"
        }, {
            field: "CompanyName",
            title: $scope.Labels.TKR_LawFirm
            , minScreenWidth: tabletWidth
            , width: "7.6%"
        }, {
            field: "OfficeName",
            title: $scope.Labels.TKR_OfficeName
            , minScreenWidth: tabletWidth
            , width: "7.85%"
        }, {
            field: "Division",
            title: $scope.Labels.TKR_Division,
            minScreenWidth: mobileWidth,
            template: '<label class="form-control  label-color-weight no-space-break" style=" font-size: 11px; height: 26px; padding: 4px 10px;  margin-bottom: -1px;" #if (ApprovalInd==\'D\' && AllowEditDeclinedRate==\'N\') {#disabled class="declined"#}#>#if (Division==\'\'){#{{Labels.PlaceholderAll}}#}else{##:Division##}#</label>',
            editor: divisionComboBoxEditor,
            width: "8%"
        }, {
            field: "DivisionOfficeName",
            title: $scope.Labels.TKR_DivisionOffice,
            minScreenWidth: tabletWidth,
            template: '<label class="form-control  label-color-weight no-space-break" style=" font-size: 11px; height: 26px; padding: 4px 10px;  margin-bottom: -1px;" #if (ApprovalInd==\'D\' && AllowEditDeclinedRate==\'N\') {#disabled class="declined"#}#>#if (DivisionOfficeName==\'\'){#{{Labels.PlaceholderAll}}#}else{##:DivisionOfficeName##}#</label>',
            editor: divisionOfficeComboBoxEditor,
            width: "7.9%"
        }, {
            field: "LOBCode",
            title: $scope.Labels.TKR_LOBCode,
            minScreenWidth: tabletWidth,
            template: '<label class="form-control  label-color-weight no-space-break" style=" font-size: 11px; height: 26px; padding: 4px 10px;  margin-bottom: -1px;" #if (ApprovalInd==\'D\' && AllowEditDeclinedRate==\'N\') {#disabled class="declined"#}#>#if (LOBCode==\'\'){#{{}}#}else{##:LOBDescription##}#</label>',
            editor: lobComboBoxEditor,
            width: "7.8%"
        }, {
            field: "MatterId",
            title: $scope.Labels.TKR_MatterId,
            minScreenWidth: tabletWidth,
            template: '<label class="form-control  label-color-weight no-space-break" style=" font-size: 11px; height: 26px; padding: 4px 10px;  margin-bottom: -1px;" #if (ApprovalInd==\'D\' && AllowEditDeclinedRate==\'N\') {#disabled class="declined"#}#>#:MatterId#</label>',
            editor: numberEditor,
            width: "7.9%",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        }, {
            field: "TKName",
            title: $scope.Labels.TKR_TimekeeperName,
            minScreenWidth: tabletWidth
            , width: "7.9%"
        },
        {
            field: "AllowEditDeclinedRate",
            title: "",
            width: "0%"
        },
        {
            field: "EmployeeCD",
            title: $scope.Labels.TKR_TKInitial,
            minScreenWidth: tabletWidth
            , width: "7.7%"
        },
        {
            field: "HourlyRate",
            title: $scope.Labels.TKR_HourlyRate,
            minScreenWidth: tabletWidth,
            template: '<label class="form-control  label-color-weight no-space-break" style=" font-size: 11px; height: 26px; padding: 4px 10px;  margin-bottom: -1px;" #if (ApprovalInd==\'D\' && AllowEditDeclinedRate==\'N\') {#disabled class="declined"#}#>#:HourlyRate#</label>',
            editor: numberEditor,
            decimals: 0,
            format: "{0:n2}"
            , width: "7.9%",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        }, {
            field: "EffectiveDate",
            title: $scope.Labels.TKR_EffectiveDate,
            minScreenWidth: tabletWidth,
            template: '<label class="form-control label-color-weight no-space-break" style=" font-size: 11px; height: 26px; padding: 4px 10px;  margin-bottom: -1px;" #if (ApprovalInd==\'D\' && AllowEditDeclinedRate==\'N\') {#disabled class="declined"#}# title="Expiration Date: #=kendo.toString(ExpirationDate, "MM/dd/yyyy" )#">#:kendo.toString(EffectiveDate, "MM/dd/yyyy" )#</label>',
            width: "9%",
            format: "yyyy-MM-dd",
            editor: effectiveDatePicker
        }, {
            field: "ApprovalInd",
            title: $scope.Labels.TKR_ApprInd,
            template: '<label  class="form-control label-color-weight no-space-break" style=" font-size: 11px; height: 26px; padding: 4px 10px;  margin-bottom: -1px;" #if (ApprovalInd==\'D\' && AllowEditDeclinedRate==\'N\') {#disabled class="declined"#}#>#:ApprovalInd#</label>', minScreenWidth: tabletWidth,
            editor: approvalIndDropDownEditor
            , width: "7.9%"
        }, {
            field: "TKCategoryCode",
            title: $scope.Labels.TKR_TKCatCd,
            minScreenWidth: tabletWidth
            , width: "6.9%"
        }];

    $scope.TimekeeperGridOptions.excelExport = function (e) {
        var sheet = e.workbook.sheets[0];
        for (var i = 0; i < sheet.columns.length; i++) {
            sheet.columns[i].autoWidth = true;
        }
    }

    OnCancel = function () {
        if ($scope.expandedRow != null) {
            $scope.theGrid.collapseRow($scope.expandedRow);
            $scope.expandedRow = null;
        }
    };

    OnClickDetails = function (event) {
        $scope.hasDeclineNotes = false;
        var cell = $(event.currentTarget).closest("td");
        var row = cell.closest("tr");

        if ($scope.expandedRow != null) {
            $scope.theGrid.collapseRow($scope.expandedRow);
            if ($scope.expandedRow[0] != row[0]) {
                $scope.theGrid.select(row);
                $scope.theGrid.expandRow(row);
            }
            else {
                $scope.expandedRow = null;
            }
        }
        else {
            $scope.theGrid.select(row);
            $scope.theGrid.expandRow(row);
        }
    };

    OnClickDeclineNotes = function (TKRateId, event) {
        $scope.hasDeclineNotes = true;
        $scope.DeclineNote = "";
        $scope.DeclineDate = "";
        $scope.DeclinedBy = "";
        $.ajax({
            url: timekeeperDeclineNotesAPI,
            data: {
                iEnvID: localStorageService.get("userProfileData").EnvId,
                iTKRateId: TKRateId
            },
            async: false,
            success: function (result) {
                $scope.DeclineNote = result.DeclineNote;
                $scope.DeclineDate = result.DeclineDate;
                $scope.DeclinedBy = result.DeclinedBy;
                var cell = $(event.currentTarget).closest("td");
                $scope.theGrid.editCell(cell);
                $scope.theGrid.select(cell.closest("tr"));
                $scope.theGrid.expandRow(cell.closest("tr"));
            }
        });
    };

    $scope.OnFocusEditor = function (event) {
        var cell = $(event.currentTarget).closest("td");
        $scope.theGrid.select(cell.closest("tr"));
        $scope.theGrid.editCell(cell);
    };

    function numberEditor(container, options) {
        if (options.model.ApprovalInd != "D" || options.model.dirty == true || $scope.AllowEditDeclinedRate) {
            $('<input name="' + options.field + '" data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoNumericTextBox({
                    format: "n2",
                    decimals: 2,
                    min: 0,
                    step: 1
                });
        }
        else {
            $scope.theGrid.closeCell();
            DisplayDeclinedMessage();
        }
    };

    $scope.SaveLawfrimFormOnenter = function (value) {
        $('#' + value).trigger('click');
    };
    function effectiveDatePicker(container, options) {
        if (options.model.ApprovalInd != "D" || options.model.dirty == true || $scope.AllowEditDeclinedRate) {
            $('<input data-bind="value:' + options.field + '" />')
                .appendTo(container)
                .kendoDatePicker({
                    format: "MM/dd/yyyy",
                    parseFormats: ["MM/dd/yyyy"]
                });
        }
        else {
            $scope.theGrid.closeCell();
            DisplayDeclinedMessage();
        }
    };

    function divisionComboBoxEditor(container, options) {
        if (!$scope.disableLawfirm || $scope.AllowEditDeclinedRate) {
            previousDivision = options.model.Division;
            if (options.model.ApprovalInd != "D" || options.model.dirty == true || $scope.AllowEditDeclinedRate) {
                if ($scope.sourceDivisionInline == null) {
                    $scope.sourceDivisionInline = new kendo.data.DataSource({
                        transport: {
                            read: {
                                url: timekeeperDivisionListAPI,
                                data: {
                                    envId: localStorageService.get("userProfileData").EnvId,
                                    empId: localStorageService.get("userProfileData").EmployeeId
                                }
                            }
                        },
                        requestEnd: function (e) {
                            if (typeof e.response !== 'undefined') {
                                if (!$scope.isArchDivAdmin)
                                    e.response.unshift({ "DivisionID": "0", "DivisionName": $scope.Labels.PlaceholderAll });
                            }
                        }
                    });
                }
                $('<input data-text-field="DivisionName" data-value-field="DivisionID" data-bind="value:DivisionId"/>')
                    .appendTo(container)
                    .kendoComboBox({
                        autoBind: true,
                        autoWidth: true,
                        dataSource: $scope.sourceDivisionInline,
                        dataTextField: "DivisionName",
                        dataValueFiled: "DivisionID",
                        select: function (event) {
                            var grid = $("#theGrid").data("kendoGrid");
                            var selectedItem = grid.dataItem(grid.select());
                            selectedItem.Division = event.dataItem.DivisionName;
                            selectedItem.DivisionId = event.dataItem.DivisionID;
                            selectedItem.dirty = true;
                            var cell = $(event.sender.element).closest("td");
                            cell.addClass("k-dirty-cell");
                        },
                        change: function (event) {
                            var grid = $("#theGrid").data("kendoGrid");
                            var selectedItem = grid.dataItem(grid.select());
                            if (this.value() == "") {
                                selectedItem.DivisionId = 0;
                                selectedItem.Division = "";
                            }
                            selectedItem.DivisionOfficeName = "";
                            selectedItem.DivisionOfficeId = 0;
                            selectedItem.LOBDescription = "";
                            selectedItem.LOBCode = "";
                            var eCell = $("#theGrid").find(".k-edit-cell");
                            eCell.addClass("k-dirty-cell");
                            eCell.next().addClass("k-dirty-cell");
                            grid.editCell(eCell.next());
                            eCell.next().next().addClass("k-dirty-cell");
                            grid.editCell(eCell.next().next());
                            grid.closeCell();
                        }
                    });
            }
            else {
                setTimeout(function () {
                    $scope.theGrid.closeCell();
                    DisplayDeclinedMessage();
                });
            }
        }
        else {
            setTimeout(function () {
                $scope.theGrid.closeCell();
                DisplayDeclinedMessage();
            });
        }
    }

    function divisionOfficeComboBoxEditor(container, options) {
        if (!$scope.disableLawfirm || $scope.AllowEditDeclinedRate) {
            previousDivision = options.model.Division;
            if (options.model.ApprovalInd != "D" || options.model.dirty == true || $scope.AllowEditDeclinedRate) {
                var grid = $("#theGrid").data("kendoGrid");
                var selectedItem = grid.dataItem(grid.select());
                var dataSource = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: lawfirmDivisionOfficeAPI,
                            data: {
                                iEnvID: localStorageService.get("userProfileData").EnvId,
                                iDivisionId: selectedItem.DivisionId || 0,
                                iEmpId: localStorageService.get("userProfileData").EmployeeId
                            }
                        }
                    },
                    requestEnd: function (e) {
                        if (typeof e.response !== 'undefined') {
                            if (!$scope.isArchDivAdmin)
                                e.response.unshift({ "OfficeID": "0", "OfficeName": $scope.Labels.PlaceholderAll });
                        }
                    }
                });
                $('<input data-text-field="OfficeName" data-value-field="OfficeID" data-bind="value:DivisionOfficeId"/>')
                    .appendTo(container)
                    .kendoComboBox({
                        autoBind: true,
                        autoWidth: true,
                        dataSource: dataSource,
                        dataTextField: "OfficeName",
                        dataValueFiled: "OfficeID",
                        select: function (event) {
                            var grid = $("#theGrid").data("kendoGrid");
                            var selectedItem = grid.dataItem(grid.select());
                            selectedItem.DivisionOfficeName = event.dataItem.OfficeName;
                            selectedItem.DivisionOfficeId = event.dataItem.OfficeID;
                            selectedItem.dirty = true;
                            var cell = $(event.sender.element).closest("td");
                            cell.addClass("k-dirty-cell");
                        },
                        change: function (event) {
                            var grid = $("#theGrid").data("kendoGrid");
                            var selectedItem = grid.dataItem(grid.select());
                            if (this.value() == "") {
                                selectedItem.DivisionOfficeName = "";
                                selectedItem.DivisionOfficeId = 0;
                            }
                            var eCell = $("#theGrid").find(".k-edit-cell");
                            eCell.addClass("k-dirty-cell");
                            grid.closeCell();
                        }
                    });
            }
            else {
                setTimeout(function () {
                    $scope.theGrid.closeCell();
                    DisplayDeclinedMessage();
                });
            }
        }
        else {
            setTimeout(function () {
                $scope.theGrid.closeCell();
                DisplayDeclinedMessage();
            });
        }
    }

    function lobComboBoxEditor(container, options) {
        if (!$scope.disableLawfirm || $scope.AllowEditDeclinedRate) {
            previousDivision = options.model.Division;
            if (options.model.ApprovalInd != "D" || options.model.dirty == true || $scope.AllowEditDeclinedRate) {
                var grid = $("#theGrid").data("kendoGrid");
                var selectedItem = grid.dataItem(grid.select());
                var sourceLobInline = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: lawfirmLOBAPI,
                            data: {
                                iEnvID: localStorageService.get("userProfileData").EnvId,
                                iMatterId: -1,
                                iDivisionId: selectedItem.DivisionId || -1
                            }
                        }
                    },
                    requestEnd: function (e) {
                        if (typeof e.response !== 'undefined') {
                            if (!$scope.isArchDivAdmin)
                                e.response.unshift({ "LineOfBusinessCode": "", "LineOfBusinessDesc": $scope.Labels.PlaceholderAll });
                        }
                    }
                });
                $('<input data-text-field="LineOfBusinessDesc" data-value-field="LineOfBusinessCode" data-bind="value:LOBCode"/>')
                    .appendTo(container)
                    .kendoComboBox({
                        autoBind: true,
                        autoWidth: true,
                        dataSource: sourceLobInline,
                        dataTextField: "LineOfBusinessDesc",
                        dataValueFiled: "LineOfBusinessCode",
                        select: function (event) {
                            var grid = $("#theGrid").data("kendoGrid");
                            var selectedItem = grid.dataItem(grid.select());
                            selectedItem.LOBDescription = event.dataItem.LineOfBusinessDesc;
                            selectedItem.LOBCode = event.dataItem.LineOfBusinessCode;
                            selectedItem.dirty = true;
                            var cell = $(event.sender.element).closest("td");
                            cell.addClass("k-dirty-cell");
                        },
                        change: function (event) {
                            var grid = $("#theGrid").data("kendoGrid");
                            var selectedItem = grid.dataItem(grid.select());
                            if (this.value() == "") {
                                selectedItem.LOBDescription = "";
                                selectedItem.LOBCode = "";
                            }
                            var eCell = $("#theGrid").find(".k-edit-cell");
                            eCell.addClass("k-dirty-cell");
                            grid.closeCell();
                        }
                    });
            }
            else {
                setTimeout(function () {
                    $scope.theGrid.closeCell();
                    DisplayDeclinedMessage();
                });
            }
        }
        else {
            setTimeout(function () {
                $scope.theGrid.closeCell();
                DisplayDeclinedMessage();
            });
        }
    }

    function approvalIndDropDownEditor(container, options) {
        if (!$scope.disableLawfirm) {
            previousApprovalInd = options.model.ApprovalInd;
            if (options.model.ApprovalInd != "D" || options.model.dirty == true) {
                $('<input data-text-field="ApprovalInd" onchange="OnChangeApprovalInd(event);" data-value-field="ApprovalInd" data-bind="value:' + options.field + '"/>')
                    .appendTo(container)
                    .kendoDropDownList({
                        autoBind: false,
                        dataSource: {
                            data: [{ ApprovalInd: "Y" }, { ApprovalInd: "N" }, { ApprovalInd: "D" }]
                        }
                    });
            }
            else {
                setTimeout(function () {
                    $scope.theGrid.closeCell();
                    DisplayDeclinedMessage();
                });
            }
        }
        else {
            setTimeout(function () {
                $scope.theGrid.closeCell();
                DisplayDeclinedMessage();
            });
        }
    };

    OnChangeApprovalInd = function (event) {
        if (event.target.value == "D") {
            $scope.textAreaTextLenght = 0;
            $.ajax({
                url: getDeclineNotesDefaultCommentsAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    EmpId: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                success: function (result) {
                    $scope.DeclineNotes = result;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
            });
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            var addDeclineNotes = $('#AddDeclineNotes');
            var declineNotesTextArea = addDeclineNotes.find('#DeclineNotesTextArea');
            declineNotesTextArea[0].value = "";
            addDeclineNotes.modal('show');
        }
    };

    DisplayDeclinedMessage = function () {
        if (!$scope.isDeclinedMessageDisplayed) {
            $scope.isDeclinedMessageDisplayed = true;
            bootbox.dialog({
                message: $scope.Labels.DeclinedMessage,
                title: $scope.Labels.Title,
                onEscape: function () {
                    $scope.isDeclinedMessageDisplayed = false;
                },
                buttons: {
                    Ok: {
                        label: $scope.Labels.Ok,
                        callback: function () {
                            $scope.isDeclinedMessageDisplayed = false;
                        }
                    }
                }
            });
        }
    }

    $scope.takeGridData = function () {
        var submitdateFrom = "";
        var submitdateTo = "";
        var lawFirm = $('#LawFirmComboBox').data("kendoComboBox").value();
        var office = $('#OfficeComboBox').data("kendoComboBox").value();
        var approval = $('#ApprovalComboBox').data("kendoComboBox").value();
        var TKCategoryCode = $('#TKCategoryCdComboBox').data("kendoComboBox").value();
        if ($scope.isArchDivAdmin)
            var division = localStorageService.get(lsUsrPData).CompanyId;
        else
            var division = $('#DivisionComboBox').data("kendoComboBox").value();
        var LOBCode = $('#LOBCdComboBox').data("kendoComboBox").value();
        if (typeof lawFirm === 'undefined' || lawFirm === '' || lawFirm === '0')
            lawFirm = 'null';
        if (typeof office === 'undefined' || office === '' || office === '0' || office === "Must Select Law Firm First")
            office = 'null';
        if (typeof approval === 'undefined' || approval === '' || approval === 'Any')
            approval = 'null';
        if (typeof TKCategoryCode === 'undefined' || TKCategoryCode === '' || TKCategoryCode === 'All')
            TKCategoryCode = 'null';
        if (typeof division === 'undefined' || division === '' || division === 'All')
            division = 'null';
        if (typeof LOBCode === 'undefined' || LOBCode === '' || LOBCode === 'All')
            LOBCode = 'null';

        return {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            sLawFirm: lawFirm,
            sOffice: parseInt(office),
            sFirstName: EscapeSpecialChars($("#FirstName").val()),
            sLastName: EscapeSpecialChars($("#LastName").val()),
            sEmployeeNumber: EscapeSpecialChars($("#TimekeeperInitials").val()),
            sApprovalInd: approval,
            sMatterId: parseInt($("#MatterId").val()),
            sUserId: $("#UserId").val(),
            sDivId: parseInt(division),
            sTKCategoryCd: EscapeSpecialChars(TKCategoryCode),
            sLobCd: LOBCode,
            iFirstRow: 0,
            iLastRow: 100,
            sSortOrder: $scope.GetSortOrder(),
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            ExcExpiredRt: ($scope.excExpiredChecked || false) == true ? 'Y' : 'N',
            submitteddateFrom: $("#submitteddateFrom").val(),
            submitteddateTo: $("#submitteddateTo").val(),
        };
    };

    $scope.SearchLawFirmDataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: lawfirmAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId,
                        companyID: localStorageService.get("userProfileData").CompanyId,
                        companyCode: $scope.currentCompanyTypeCode
                    },
                    dataType: "json",
                    success: function (result) {
                        $scope.searchLawfirmData = result;
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    });

    $scope.LawFirmComboBoxOnChange = function () {
        var LawfirmComboBox = $('#LawFirmComboBox').data("kendoComboBox");
        $('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
        var companyID = LawfirmComboBox.value();
        if (companyID == 0) {
            $('#OfficeComboBox').data("kendoComboBox").setDataSource();
            $('#OfficeComboBox').data("kendoComboBox").dataSource.add({
                Office: $scope.Labels.PlaceholderMustSelectLF, OfficeID: "0"
            });
            $('#OfficeComboBox').data("kendoComboBox").select(0);

        }
        else {
            var dataSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: localStorageService.get("userProfileData").EnvId,
                                DivID: companyID,
                                EmpCode: localStorageService.get("userProfileData").EmployeeId
                            },
                            dataType: "json",
                            success: function (result) {
                                result.unshift({ "OfficeID": "0", "Office": $scope.Labels.PlaceholderNoSelection });
                                options.success(result);
                            }
                        });
                    }
                }
            });
            $('#OfficeComboBox').data("kendoComboBox").setDataSource(dataSource);
            $('#OfficeComboBox').data("kendoComboBox").input.attr("placeholder", $scope.Labels.PlaceholderNoSelection);
            $('#OfficeComboBox').data("kendoComboBox").value("");
        }
    };

    $scope.lawFirmCtrlDataBound = function (e) {
        if ($scope.disableLawfirm) {
            this.select(this.ul.children().eq(0));
            this.close();
            this.trigger("change");
        }
        if (this.dataSource.data().length > 0) {
            if ($scope.AddRateLawfirmId !== null && typeof $scope.AddRateLawfirmId !== 'undefined') {

            }
            else if ($scope.detailsCompanyId !== null && typeof $scope.detailsCompanyId !== 'undefined') {
                this.select(function (dataItem) {
                    return dataItem.LawFirmID === $scope.detailsCompanyId;
                });
                this.trigger("change");

            }
        }
    };

    $scope.ApprovalDataSource = new kendo.data.DataSource({
        data: [
            { ApprovalId: "", ApprovalName: $scope.Labels.PlaceholderAny },
            { ApprovalId: "Y", ApprovalName: $scope.Labels.Approved },
            { ApprovalId: "N", ApprovalName: $scope.Labels.Unapproved },
            { ApprovalId: "D", ApprovalName: $scope.Labels.Declined }
        ]
    });

    $scope.sourceTKCatCode = {
        transport: {
            read: {
                url: lawfirmTKCatCodeAPI,
                data: {
                    iEnvID: localStorageService.get("userProfileData").EnvId
                }
            }
        },
        requestEnd: function (e) {
            if (typeof e.response !== 'undefined') {
                e.response.unshift({ "TimekeeperCategoryCode": "", "TimekeeperCategoryDesc": $scope.Labels.PlaceholderAll });
            }
        }
    };

    $scope.sourceDivisions = {
        transport: {
            read: {
                url: timekeeperDivisionListAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    empId: localStorageService.get("userProfileData").EmployeeId
                }
            }
        },
        requestEnd: function (e) {
            if (typeof e.response !== 'undefined') {
                if (!$scope.isArchDivAdmin)
                    e.response.unshift({ "DivisionID": "", "DivisionName": $scope.Labels.PlaceholderAll });
                if ($scope.isArchDivAdmin)
                    $('#DivisionComboBox').data("kendoComboBox").value(localStorageService.get(lsUsrPData).CompanyId);
                $('#DivisionComboBox').data("kendoComboBox").list.width("auto");
            }
        }
    };

    $scope.sourceLOBDescCodes = {
        transport: {
            read: {
                url: lawfirmLOBAPI,
                data: {
                    iEnvID: localStorageService.get("userProfileData").EnvId,
                    iMatterId: -1,
                    iDivisionId: -1
                }
            }
        },
        requestEnd: function (e) {
            if (typeof e.response !== 'undefined') {
                e.response.unshift({ "LineOfBusinessCode": "", "LineOfBusinessDesc": $scope.Labels.PlaceholderAll });
            }
        }
    };

    $scope.listViewTemplateLawFirm = $("#templateLawFirm").html();
    $scope.listViewEditTemplateLawFirm = $("#editTemplateLawFirm").html();

    $scope.listViewTemplateOffice = $("#templateOffice").html();
    $scope.listViewEditTemplateOffice = $("#editTemplateOffice").html();

    $scope.listViewTemplateEmployee = $("#templateEmployee").html();
    $scope.multiSelectHeaderTemplate = $("#templateMultiSelectHeader").html();
    $scope.listViewEditTemplateEmployee = $("#editTemplateEmployee").html();

    $scope.listViewTemplateRate = $("#templateRate").html();
    $scope.listViewEditTemplateRate = $("#editTemplateRate").html();

    $scope.listViewTemplateGlobalRate = $("#templateGlobalRate").html();
    $scope.listViewEditTemplateGlobalRate = $("#editTemplateGlobalRate").html();

    $scope.ToggleActiveButtons = function (id) {
        switch (id) {
            case '#addEmployeeBtn':
                $("#addEmployeeBtn").addClass('active');
                $("#addRateBtn").removeClass('active');
                $("#addGlobalRateBtn").removeClass('active');
                break;
            case '#addRateBtn':
                $("#addEmployeeBtn").removeClass('active');
                $("#addRateBtn").addClass('active');
                $("#addGlobalRateBtn").removeClass('active');
                break;
            case '#addGlobalRateBtn':
                $("#addEmployeeBtn").removeClass('active');
                $("#addRateBtn").removeClass('active');
                $("#addGlobalRateBtn").addClass('active');
                break;
            default:
                $("#addEmployeeBtn").removeClass('active');
                $("#addRateBtn").removeClass('active');
                $("#addGlobalRateBtn").removeClass('active');
                break;
        }
    }

    $scope.addEmployee = function (lawfirmId, office) {
        $scope.RequiredFields.BarAdmittanceDate = false;
        $scope.RequiredFields.YearsOfExperience = false;
        if (localStorageService.get("cDirty") == 'true') {
            bootbox.dialog({
                message: "Do you want to exit without saving?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $('#addEmployeeBtn').click();
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
        else {
            $scope.fnaddEmployee();
        }
    }

    $scope.fnaddEmployee = function () {
        $scope.ToggleActiveButtons("#addEmployeeBtn");
        $scope.preventSearchFromShowing = true;
        $scope.addEmployeeListView = $("#addEmployeeListView").data("kendoListView");
        $scope.addEmployeeListView.unbind("dataBound");
        $scope.addEmployeeListView.unbind("edit");
        $scope.addEmployeeListView.unbind("cancel");
        $scope.addEmployeeListView.bind("dataBound", $scope.addListViewDataBound);
        $scope.addEmployeeListView.bind("edit", $scope.employeeListViewOnEdit);
        $scope.addEmployeeListView.bind("cancel", $scope.addListViewClosing);
        $scope.addEmployeeListView.remove($scope.addEmployeeListView.element.children().first());
        setTimeout(function () {
            $scope.addEmployeeListView.add();
            $scope.addEmployeeListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            var emplLawFirmCtrl = $scope.addEmployeeListView.element.find("#employeeLawFirmComboBox").data("kendoComboBox");
            emplLawFirmCtrl.list.width("auto");
            $scope.checkboxModel.AddAnotherEmployee = false;
            $scope.checkboxModel.AddTkRates = true;

            var emplOfficeCtrl = $scope.addEmployeeListView.element.find("#employeeOfficeComboBox").data("kendoComboBox");
            emplOfficeCtrl.bind('dataBound', function () {
                if (typeof office !== 'undefined') {
                    this.select(function (dataItem) {
                        return dataItem.Office === office;
                    });
                }
            });

            $scope.disableRstPwdY = $scope.screenConfig.ConfigDetails[3].Disabled;
            $scope.disableRstPwdN = $scope.screenConfig.ConfigDetails[4].Disabled;

            if ($('input[name="FirstName"]').val() == "") {
                $("input[name=EmpStatus][value=A]").prop('checked', true);
                $("input[name=ResetPWD][value=N]").prop('checked', true);
                $("input[name=BillingContact][value=N]").prop('checked', true);
                $("input[name=PrimaryContact][value=N]").prop('checked', true);
            }
            $scope.addEmployeeListView.element.find("#AddETkRates")[0].checked = true;
            $scope.preventSearchFromShowing = false;
        }, 100);
    };

    $scope.addRate = function (lawfirm, officeId, employee) {
        $scope.detailsDivisionId = 0;
        $scope.detailsLOB = null;
        $('#rateTimekeeperInitials').val("");

        if (localStorageService.get("cDirty") == 'true') {
            bootbox.dialog({
                message: "Do you want to exit without saving?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $scope.fnaddRate(lawfirm, officeId, employee);
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
        else
            $scope.fnaddRate(lawfirm, officeId, employee);
    }

    $scope.fnaddRate = function (lawfirm, officeId, employee) {
        var TimekeeperInit = localStorageService.get("TimekeeperInit");
        localStorageService.remove("TimekeeperInit");
        $scope.AddRateLawfirmId = null;
        $scope.AddRateOfficeId = null;
        $scope.AddRateEmployee = null;
        $scope.EffectiveDate = '';
        if (typeof lawfirm !== 'undefined') {
            $scope.AddRateLawfirmId = lawfirm;
        }
        if (typeof officeId !== 'undefined') {
            $scope.AddRateOfficeId = officeId;
        }
        if (typeof employee !== 'undefined') {
            $scope.AddRateEmployee = employee;
        }
        $scope.ToggleActiveButtons("#addRateBtn");
        $scope.preventSearchFromShowing = true;
        $scope.TKApprovalIndicator = 'N';
        if (!$scope.disableLawfirm) {
            $scope.TKApprovalIndicator = 'Y';
        }

        $scope.addRateListView = $("#addRateListView").data("kendoListView");
        $scope.addRateListView.unbind("dataBound");
        $scope.addRateListView.unbind("edit");
        $scope.addRateListView.unbind("cancel");
        $scope.addRateListView.bind("dataBound", $scope.addListViewDataBound);
        $scope.addRateListView.bind("edit", $scope.rateListViewOnEdit);
        $scope.addRateListView.bind("cancel", $scope.addListViewClosing);
        $scope.addRateListView.remove($scope.addRateListView.element.children().first());
        setTimeout(function () {
            $scope.addRateListView.add();
            $scope.addRateListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            $scope.checkboxModel.AddAnotherEmployee = false;
            $scope.checkboxModel.AddTkRates = true;

            var LawFirmCtrl = $scope.addRateListView.element.find("#rateLawFirmComboBox").data("kendoComboBox");
            LawFirmCtrl.list.width("auto");

            if ($scope.AddRateLawfirmId !== null) {
                var rateLawFirmCtrl = $scope.addRateListView.element.find("#rateLawFirmComboBox").data("kendoComboBox");
                rateLawFirmCtrl.unbind('dataBound');
                rateLawFirmCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.LawFirmID === $scope.AddRateLawfirmId;
                    });
                    this.trigger("change");
                    $scope.addRateListView.element.find("#rateOfficeComboBox").data("kendoComboBox").dataSource.read();
                });
            }

            if ($scope.AddRateOfficeId !== null) {
                var rateOfficeCtrl = $scope.addRateListView.element.find("#rateOfficeComboBox").data("kendoComboBox");
                rateOfficeCtrl.unbind('dataBound');
                rateOfficeCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.OfficeID === $scope.AddRateOfficeId;
                    });
                    this.trigger("change");
                    $scope.addRateListView.element.find("#rateEmployeeComboBox").data("kendoComboBox").dataSource.read();
                });
            }
            if ($scope.AddRateEmployee !== null) {
                var rateEmployeeCtrl = $scope.addRateListView.element.find("#rateEmployeeComboBox").data("kendoComboBox");
                rateEmployeeCtrl.unbind('dataBound');
                rateEmployeeCtrl.bind('dataBound', function () {
                    this.select(-1);
                    this.select(function (dataItem) {
                        return dataItem.EmployeeName.trim() == employee.trim();
                    });
                    if (typeof this.dataItem(this.selectedIndex) !== 'undefined') {
                        $('#TimekeeperInitials').val(this.dataItem(this.selectedIndex).EmployeeCD);
                        $('#TimekeeperName').val(this.dataItem(this.selectedIndex).EmployeeName);
                        if (TimekeeperInit != null) {
                            $('#rateTimekeeperInitials').val(TimekeeperInit);
                            $('#rateTimekeeperName').val(employee.trim());
                        }
                    }
                });
            }

            $scope.rateLawFirmCtrl.dataSource.read();
            $scope.disableAppIndY = $scope.screenConfig.ConfigDetails[5].Disabled;
            $scope.disableAppIndN = $scope.screenConfig.ConfigDetails[6].Disabled;
            $scope.disableAppIndD = $scope.screenConfig.ConfigDetails[7].Disabled;
            $scope.TKApprovalIndicator = $scope.screenConfig.ConfigDetails[8].Value;
            $scope.preventSearchFromShowing = false;
            $scope.addRateListView.element.find("#AddTkRates")[0].checked = true;
            if (TimekeeperInit != null) {
                $('#rateTimekeeperInitials').val(TimekeeperInit);
                $('#rateTimekeeperName').val(employee.trim());
            }
        }, 100);
    };

    $scope.GlobalRateUpdate = function () {
        if (localStorageService.get("cDirty") == 'true') {
            bootbox.dialog({
                message: "Do you want to exit without saving?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            //fnLawFirmListViewClosing();
                            $scope.fnGlobalRateUpdate();
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
        else
            $scope.fnGlobalRateUpdate();
    };

    $scope.fnGlobalRateUpdate = function () {
        $scope.ToggleActiveButtons("#addGlobalRateBtn");
        $scope.preventSearchFromShowing = true;
        $scope.globalRateListView = $("#globalRateListView").data("kendoListView");
        $scope.globalRateListView.unbind("dataBound");
        $scope.globalRateListView.unbind("edit");
        $scope.globalRateListView.unbind("cancel");
        $scope.globalRateListView.bind("dataBound", $scope.addListViewDataBound);
        $scope.globalRateListView.bind("edit", $scope.globalRateListViewOnEdit);
        $scope.globalRateListView.bind("cancel", $scope.addListViewClosing);
        $scope.globalRateListView.remove($scope.globalRateListView.element.children().first());
        setTimeout(function () {
            $scope.globalRateListView.add();
            $scope.globalRateListView.element.find(".edit-buttons").addClass("edit-btns-margin");

            $scope.preventSearchFromShowing = false;
            var LawFirmCtrl = $('#globalRateLawFirmComboBox').data("kendoComboBox");
            LawFirmCtrl.list.width("auto");

            if ($scope.AddRateLawfirmId !== null) {
                var rateLawFirmCtrl = $scope.addRateListView.element.find("#rateLawFirmComboBox").data("kendoComboBox");
                rateLawFirmCtrl.unbind('dataBound');
                rateLawFirmCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.LawFirmID === $scope.AddRateLawfirmId;
                    });
                    this.trigger("change");
                    $scope.addRateListView.element.find("#rateOfficeComboBox").data("kendoComboBox").dataSource.read();
                });
            }
        }, 100);

    }

    $scope.addListViewDataBound = function (e) {
        if (e.sender.dataSource.total() > 0) {
            $scope.showGrid = false;
            $scope.showNewEmployee = true;
            $scope.showNewRate = true;
            $scope.showGlobalRate = true;
        }
    };

    $scope.addListViewClosing = function (e) {
        if (e)
            e.preventDefault();
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            bootbox.dialog({
                message: "Do you want to exit without saving?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $scope.fnaddListViewClosing(e);
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
        else
            $scope.fnaddListViewClosing(e);
    };

    $scope.fnaddListViewClosing = function (e) {
        if (!$scope.preventSearchFromShowing) {
            $scope.ToggleActiveButtons();
        }
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        $scope.showGlobalRate = false;
        $scope.showGrid = true;
        $scope.Data.ExpirationDate = "12/31/2049";
        $scope.currentOfficeID = null;
        $scope.currentEmployeeID = null;
        if (!$scope.preventSearchFromShowing) {
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }
    }

    $scope.cleanUpAfterAddEmployee = function () {
        $scope.addListViewClosing();
        $scope.addEmployeeListView.remove($scope.addEmployeeListView.element.children().first());
        $scope.loadGrid();
    }

    $scope.cleanUpAfterAddRate = function () {
        $scope.addListViewClosing();
        $scope.addRateListView.remove($scope.addRateListView.element.children().first());
        $scope.loadGrid();
    }

    $scope.cleanUpAfterGlobalRate = function () {
        $scope.addListViewClosing();
        $scope.globalRateListView.remove($scope.globalRateListView.element.children().first());
        $scope.loadGrid();
    }

    $scope.employeeListViewOnEdit = function (event) {
        this.element.find("#YearsOfExperience").kendoNumericTextBox({
            format: "n2",
            min: 0,
            spinners: false
        });

        var UserGroupVal1 = $('#UserGroupCode').data("kendoComboBox").value();
        if (UserGroupVal1 === 'TIMEKEEPER') {
            if ($scope.isBarAdmittanceInd) {
                $scope.IsBarAdmittanceDate = true;
                $scope.RequiredFields.BarAdmittanceDate = true;
            }
            if ($scope.IsYearsOfExperienceInd) {
                $scope.IsYearsOfExperience = true;
                $scope.RequiredFields.YearsOfExperience = true;
            }
        }
        else {
            $scope.IsBarAdmittanceDate = false;
            $scope.RequiredFields.BarAdmittanceDate = false;
            $scope.IsYearsOfExperience = false;
            $scope.RequiredFields.YearsOfExperience = false;
        }
        this.element.find(".k-update-buttonEmp").unbind('click');
        this.element.find(".k-update-buttonEmp").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var validator = $(".employee-details").kendoValidator({
                rules: {
                    dateValidation: function (input) {
                        if ((input.is("[name='BarAdmittanceDate']")) && input[0].value != "") {
                            var currentDate = Date.parse($(input).val());
                            if (!currentDate) {
                                return false;
                            }
                        }
                        return true;
                    },
                    dateSelectionRequired: function (input) {
                        if ($scope.isBarAdmittanceInd) {
                            let UserGroupVal1 = $('#UserGroupCode').data("kendoComboBox").value();
                            if ((input.is("[name='BarAdmittanceDate']")) && UserGroupVal1 === 'TIMEKEEPER' && input[0].value === "") {
                                return false;
                            }
                            return true;
                        }
                        else { return true }
                    },
                    dateMaxValidation: function (input) {
                        if ((input.is("[name='BarAdmittanceDate']")) && input[0].value != "") {
                            var currentDate = Date.parse($(input).val());
                            var today = new Date();
                            if (currentDate && (Date.parse(today) < Date.parse($(input).val()))) {
                                return false;
                            }
                        }

                        return true;
                    },
                    YearsOfExperienceValidation: function (input) {
                        if ($scope.IsYearsOfExperienceInd) {
                            var UserGroupVal1 = $('#UserGroupCode').data("kendoComboBox").value();
                            if ((input.is("[name='YearsOfExperience']")) && UserGroupVal1 === 'TIMEKEEPER' && input[0].value === "0") {
                                return false;
                            }

                            return true;
                        }
                        else { return true; }
                    },
                    ddlEmployeeGendervalidation: function (input) {
                        if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                            if (input.is("[name='EmployeeGender']") && input[0].value === '0') {
                                return false;
                            }
                            if (input.is("[name='EmployeeGender']") && ($('#' + $.find("[name='EmployeeGender']")[0].id).data("kendoComboBox").text() || '') == "") {
                                return false;
                            }
                        }

                        return true;
                    },
                    ddlEmployeeEthnicityvalidation: function (input) {
                        if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                            if (input.is("[name='EmployeeEthnicity']") && input[0].value === '0') {
                                return false;
                            }
                            if (input.is("[name='EmployeeEthnicity']") && ($('#' + $.find("[name='EmployeeEthnicity']")[0].id).data("kendoComboBox").text() || '') == "") {
                                return false;
                            }
                        }

                        return true;
                    },
                    ddlEmployeeddlOtherTkitemsvalidation: function (input) {

                        if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                            if (input.is("[name='EmpOtherTkitems']") && ($('#' + $.find("[name='EmpOtherTkitems']")[0].id).data("kendoMultiSelect").value().length == 0)) {
                                return false;
                            }
                        }

                        return true;
                    },
                },
                messages: {
                    dateValidation: "Invalid date format",
                    dateSelectionRequired: "Selection required",
                    dateMaxValidation: "Date should not be greater than today's date",
                    YearsOfExperienceValidation: "Selection required",
                    ddlEmployeeGendervalidation: "Selection Required",
                    ddlEmployeeEthnicityvalidation: "Selection Required",
                    ddlEmployeeddlOtherTkitemsvalidation: "Selection Required",
                }
            }).data("kendoValidator");
            if (validator !== null && $scope.showGrid) {
                if (validator.validate()) {
                    $scope.listViewEmployee.dataSource.sync();
                    $scope.loadGrid();
                }
            } else {
                validator = $("#addEmployeeListView").kendoValidator({
                    rules: {
                        dateValidation: function (input) {
                            if ((input.is("[name='BarAdmittanceDate']")) && input[0].value != "") {
                                var currentDate = Date.parse($(input).val());
                                if (!currentDate) {
                                    return false;
                                }
                            }
                            return true;
                        },
                        dateSelectionRequired: function (input) {
                            if ($scope.isBarAdmittanceInd) {
                                var UserGroupVal1 = $('#UserGroupCode').data("kendoComboBox").value();
                                if ((input.is("[name='BarAdmittanceDate']")) && UserGroupVal1 === 'TIMEKEEPER' && input[0].value === "") {
                                    return false;
                                }
                                return true;
                            }
                            else { return true }
                        },
                        dateMaxValidation: function (input) {
                            if ((input.is("[name='BarAdmittanceDate']")) && input[0].value != "") {
                                var currentDate = Date.parse($(input).val());
                                var today = new Date();
                                if (currentDate && (Date.parse(today) < Date.parse($(input).val()))) {
                                    return false;
                                }
                            }

                            return true;
                        },
                        YearsOfExperienceValidation: function (input) {
                            if ($scope.IsYearsOfExperienceInd) {
                                var UserGroupVal1 = $('#UserGroupCode').data("kendoComboBox").value();
                                if ((input.is("[name='YearsOfExperience']")) && UserGroupVal1 === 'TIMEKEEPER' && input[0].value === "0") {
                                    return false;
                                }

                                return true;
                            }
                            else { return true; }
                        },
                        ddlEmployeeGendervalidation: function (input) {
                            if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                                if (input.is("[name='EmployeeGender']") && input[0].value === '0') {
                                    return false;
                                }
                                if (input.is("[name='EmployeeGender']") && ($("#EmployeeGender_null").data("kendoComboBox").text() || '') == "") {
                                    return false;
                                }
                            }
                            return true;
                        },
                        ddlEmployeeEthnicityvalidation: function (input) {
                            if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                                if (input.is("[name='EmployeeEthnicity']") && input[0].value === '0') {
                                    return false;
                                }
                                if (input.is("[name='EmployeeEthnicity']") && ($("#EmployeeEthnicity_null").data("kendoComboBox").text() || '') == "") {
                                    return false;
                                }
                            }
                            return true;
                        },
                        ddlEmployeeddlOtherTkitemsvalidation: function (input) {
                            if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                                if (input.is("[name='EmpOtherTkitems']") && ($('#EmpOtherTkitems_').data("kendoMultiSelect").value().length == 0)) {
                                    return false;
                                }
                            }
                            return true;
                        },
                    },
                    messages: {
                        dateValidation: "Invalid date format",
                        dateSelectionRequired: "Selection required",
                        dateMaxValidation: "Date should not be greater than today's date",
                        YearsOfExperienceValidation: "Selection required",
                        ddlEmployeeGendervalidation: "Selection Required",
                        ddlEmployeeEthnicityvalidation: "Selection Required",
                        ddlEmployeeddlOtherTkitemsvalidation: "Selection Required",
                    }
                }).data("kendoValidator");
                if (validator.validate()) {
                    $scope.employeeDetailCompanySourceNew.sync();
                }
            }
        });

        this.element.find(".k-cancel-buttonEmp").unbind('click');
        this.element.find(".k-cancel-buttonEmp").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            $scope.listViewEmployee.cancel();
        });

        $scope.showNewRate = false;
        $scope.showGlobalRate = false;
        $scope.checkboxModel.AddAnotherEmployee = false;
        $scope.checkboxModel.AddTkRates = true;
        $scope.closeFilter();
        $scope.listViewEmployee = this;

        if (this.element.find("#EmpStatusA")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'A';
        else if (this.element.find("#EmpStatusI")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'I';
        else
            $scope.statusInitialValueOnLawFirmEdit = false;

        var userGroupCodeCtrl = this.element.find(".UserGroupCode").find("select").data("kendoComboBox");
        var logonStatusCtrl = this.element.find(".LoginStatusCode").find("select").data("kendoComboBox");

        logonStatusCtrl.bind("change", $scope.LoginStatusCodeComboBoxChange);

        var companyTypeCode = $scope.showGrid
            ? $scope.lawfirmDetailCompanySource.at(0).CompanyTypeCode
            : "L";

        $("#EmployeePhone").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("#EmployeeCellPhone").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("#EmployeeFax").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });

        var sourceUserGroup = {
            transport: {
                read: {
                    url: usergrpAPI,
                    data: {
                        EnvId: localStorageService.get("userProfileData").EnvId,
                        CompanyCode: companyTypeCode
                    }
                }
            },
            schema: {
                model: {
                    id: "UserGroupID",
                    fields: {
                        UserGroupID: { type: "string" },
                        UserGroup: { type: "string" },
                        UserGroupCombo: { type: "string" }
                    }
                },
                parse: function (response) {
                    var values = response,
                        n = values.length,
                        i = 0,
                        value;
                    for (; i < n; i++) {
                        value = values[i];
                        value.UserGroupCombo = kendo.format("{0} - {1}",
                            value.UserGroupID,
                            value.UserGroup);
                    }

                    return response;
                }
            }
        };

        userGroupCodeCtrl.setDataSource(sourceUserGroup);
        $('#UserGroupCode').data("kendoComboBox").list.width("auto");
        var userGroupCodeVal = this.dataSource.at(0).UserGroupCode;
        userGroupCodeCtrl.bind('dataBound', function () {
            userGroupCodeCtrl.select(function (dataItem) {
                return dataItem.UserGroupID === userGroupCodeVal;
            });
        });
        userGroupCodeCtrl.bind('change', userGroupComboClear);

        function userGroupComboClear(e) {
            if (this.value() == 'TIMEKEEPER') {
                if ($scope.isBarAdmittanceInd) {
                    $scope.IsBarAdmittanceDate = true;
                    $scope.RequiredFields.BarAdmittanceDate = true;
                }
                if ($scope.IsYearsOfExperienceInd) {
                    $scope.IsYearsOfExperience = true;
                    $scope.RequiredFields.YearsOfExperience = true;
                }

                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
            else {
                $scope.IsBarAdmittanceDate = false;
                $scope.RequiredFields.BarAdmittanceDate = false;
                $scope.IsYearsOfExperience = false;
                $scope.RequiredFields.YearsOfExperience = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }
        userGroupCodeCtrl.trigger('change');
        var cultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        var cultureVal = this.dataSource.at(0).Culture;
        cultureCtrl.select(function (dataItem) {
            return dataItem.Culture === cultureVal;
        });

        cultureCtrl.bind('select', $scope.EmployeeCultureComboBoxOnSelect);

        logonStatusCtrl.setDataSource($scope.logonStatusDataSource);
        var logonStatusVal = (this.dataSource.at(0).LoginStatusCode === "") ? 'I' : this.dataSource.at(0).LoginStatusCode;
        logonStatusCtrl.bind('dataBound', function () {
            logonStatusCtrl.select(function (dataItem) {
                return dataItem.LogonStatusID === logonStatusVal;
            });
        });

        logonStatusCtrl.trigger('dataBound');
        logonStatusCtrl.trigger('change');

        if ($scope.showGrid) {
            var officeIDCtrl = this.element.find(".OfficeID").find("select").data("kendoComboBox");

            var sourceOffice = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: lawfirmOfficeAPI,
                        data: {
                            EnvID: localStorageService.get("userProfileData").EnvId,
                            DivID: $scope.detailLawFirmId,
                            EmpCode: $scope.detailEmployeeId
                        }
                    }
                }
            });
            officeIDCtrl.setDataSource(sourceOffice);
            officeIDCtrl.bind('dataBound', function () {
                officeIDCtrl.select(function (dataItem) {
                    return dataItem.OfficeID === $scope.detailOfficeId;
                });
            });
        } else {
            var officeIDCtrl = this.element.find(".OfficeID").find("select").data("kendoComboBox");
            officeIDCtrl.value("empty");

            document.getElementById('employeeLawFirmComboBox').setAttribute('required', 'required');
            document.getElementById('employeeOfficeComboBox').setAttribute('required', 'required');

            $scope.addLawFirmDataSource.read();

            $scope.EmployeeLawFirmCtrl = this.element.find("#employeeLawFirmComboBox").data("kendoComboBox");
            $scope.EmployeeOfficeCtrl = this.element.find('#employeeOfficeComboBox').data("kendoComboBox");
            $scope.EmployeeLawFirmCtrl.bind("dataBound", $scope.lawFirmCtrlDataBound);
            $scope.EmployeeLawFirmCtrl.unbind('change');
            $scope.EmployeeLawFirmCtrl.bind('change', $scope.EmployeeLawFirmComboBoxChange);

            $scope.EmployeeOfficeCtrl.unbind('change');
            $('#employeeLawFirmComboBox').data("kendoComboBox").list.width("auto");

            $scope.EmployeeOfficeCtrl.bind('change', function (e) {
                if (typeof $scope.EmployeeOfficeCtrl.selectedIndex === 'undefined' || $scope.EmployeeOfficeCtrl.selectedIndex === -1 || $scope.EmployeeOfficeCtrl.value() === "") {
                    $scope.EmployeeOfficeCtrl.selectedIndex = -1;
                    $scope.EmployeeOfficeCtrl.value("");
                }
            });
        }

        $scope.sourceGender = new kendo.data.DataSource({
            transport: {
                read: {
                    url: GetGenderAPI,
                    data: { iEnvID: localStorageService.get("userProfileData").EnvId }
                }
            }
        });

        if (typeof $scope.listViewEmployee.dataSource !== 'undefined' && typeof $scope.listViewEmployee.dataSource.at(0) !== 'undefined' && $scope.listViewEmployee.dataSource.at(0).EmpGenderID > 0) {
            $('#EmployeeGender_' + $scope.listViewEmployee.dataSource.at(0).EmployeeID).data("kendoComboBox").value($scope.listViewEmployee.dataSource.at(0).EmpGenderID);
        }

        $scope.sourceEthnicity = new kendo.data.DataSource({
            transport: {
                read: {
                    url: GetEthnicityAPI,
                    data: { iEnvID: localStorageService.get("userProfileData").EnvId }
                }
            }
        });

        if (typeof $scope.listViewEmployee.dataSource !== 'undefined' && typeof $scope.listViewEmployee.dataSource.at(0) !== 'undefined' && $scope.listViewEmployee.dataSource.at(0).EmpEthnicityID > 0) {
            $('#EmployeeEthnicity_' + $scope.listViewEmployee.dataSource.at(0).EmployeeID).data("kendoComboBox").value($scope.listViewEmployee.dataSource.at(0).EmpEthnicityID);
        }

        var checkInputs = function (elements) {
            elements.each(function () {
                var element = $(this);
                var input = element.children("input");

                input.prop("checked", element.hasClass("k-state-selected"));
            });
        };

        var sourceOtherTkIdentifier = new kendo.data.DataSource({
            transport: {
                read: {
                    url: GetOtherTKIdentifierAPI,
                    data: { iEnvID: localStorageService.get("userProfileData").EnvId }
                },
            }
        });

        $scope.searchSelectedValues = [];
        $("#EmpOtherTkitems_" + $scope.listViewEmployee.dataSource.at(0).EmployeeRNo).kendoMultiSelect({
            dataTextField: "EmpOtherTkIdentifierDesc",
            dataValueField: "EmpOtherTkIdentifierID",
            value: $scope.searchSelectedValues,
            dataSource: sourceOtherTkIdentifier,
            required: "required",
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.EmpOtherTkIdentifierDesc#",
            autoClose: false,
            change: function () {
                var ChooseNotAnsID = -1;

                for (i = 0; i < this.dataItems().length; i++) {
                    if (this.dataItems()[i].EmpOtherTkIdentifierDesc === 'Choose Not To Answer') {
                        ChooseNotAnsID = this.dataItems()[i].EmpOtherTkIdentifierID;
                    }
                }

                if (ChooseNotAnsID >= 0) {
                    var selVal = new Array(ChooseNotAnsID)
                    this.value(selVal);
                }


                var items = this.ul.find("li");
                checkInputs(items);
            }
        });


        angular.forEach($scope.listViewEmployee.dataSource.at(0).EmpOtherTkData, function (value, key) {
            $scope.searchSelectedValues.push(value.EmpOtherTkID);
        });

        $('#EmpOtherTkitems_' + $scope.listViewEmployee.dataSource.at(0).EmployeeRNo).data('kendoMultiSelect').value($scope.searchSelectedValues);


        setTimeout(function () { $(window).trigger('resize'); });
    };

    $scope.approvalIndicatorChange = function (e) {
        if ($("#ApprovalIndicatorY")[0].checked)
            $scope.TKApprovalIndicator = 'Y';
        else if ($("#ApprovalIndicatorN")[0].checked)
            $scope.TKApprovalIndicator = 'N';
        else if ($("#ApprovalIndicatorD")[0].checked) {
            $scope.TKApprovalIndicator = 'D';

        }

        if ($scope.TKApprovalIndicator == "D") {
            $scope.textAreaTextLenght = 0;
            $.ajax({
                url: getDeclineNotesDefaultCommentsAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    EmpId: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                success: function (result) {
                    $scope.DeclineNotes = result;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
            });

            declineind = true;
            var addDeclineNotes = $('#AddDeclineNotes');
            var declineNotesTextArea = addDeclineNotes.find('#DeclineNotesTextArea');
            declineNotesTextArea[0].value = "";
            addDeclineNotes.modal('show');

        }

    }

    $scope.rateListViewOnEdit = function (event) {
        if ($scope.showGrid) {
            $('#rateLawFirmComboBox').prop("required", false);
            $('#rateOfficeComboBox').prop("required", false);
            $('#rateEmployeeComboBox').prop("required", false);
        }
        else {
            $('#rateLawFirmComboBox').prop("required", true);
            $('#rateOfficeComboBox').prop("required", true);
            $('#rateEmployeeComboBox').prop("required", true);
        }
        this.element.find(".k-update-buttonR").unbind('click');
        this.element.find(".k-update-buttonR").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var validator = $(".timekeeper-details").kendoValidator({
                rules: {
                    greaterdate: function (input) {
                        if (input.is("[name='rateEffectiveDate']"))
                            $scope.EffectiveDate = input[0].value;
                        if (input.is("[name='ExpirationDate']") && $scope.EffectiveDate !== "" && $scope.EffectiveDate !== undefined &&
                            $('#ExpirationDate')[0].value !== "" && isValidDate(input[0].value) && $('#ExpirationDate')[0].value !== undefined) {
                            if (kendo.parseDate($scope.EffectiveDate) > kendo.parseDate($('#ExpirationDate')[0].value)) {
                                return false;
                            }
                        }
                        return true;
                    },
                    ExpirationDateFormat: function (input) {
                        if (input.is("[name='ExpirationDate']") && input[0].value != "" && !isValidDate(input[0].value)) {
                            return false;
                        }
                        return true;
                    },
                    EffectiveDateFormat: function (input) {
                        if (input.is("[name='rateEffectiveDate']") && input[0].value != "" && !isValidDate(input[0].value)) {
                            return false;
                        }
                        return true;
                    },
                    expirationdatevalidation: function (input) {
                        if (input.is("[name='ExpirationDate']") && input[0].value === "") {
                            return false;
                        }
                        return true;
                    },
                    LOBDivvalidation: function (input) {
                        if (input.is("[name='rateDivision']") && input[0].value === "" && $scope.isRateDivRequired) {
                            if ($scope.ParentCompanyName.toUpperCase() === "PMAIC") {
                                if ($('#rateMatterID')[0].value === "0") {
                                    return false;
                                }
                            } else {
                                return false;
                            }
                        }
                        return true;
                    },
                    LOBDescvalidation: function (input) {
                        if (input.is("[name='rateLOB']") && input[0].value === "" && $scope.isRateLOBRequired && $('#rateMatterID')[0].value === "0" && $scope.TKApprovalIndicator !== "D") {
                            return false;
                        }
                        return true;
                    },

                },
                messages: {
                    greaterdate: "Expiration Date can not be less than the Effective Date.",
                    expirationdatevalidation: "Expiration date is required.",
                    ExpirationDateFormat: "Date must be in MM/DD/YYYY format.",
                    EffectiveDateFormat: "Date must be in MM/DD/YYYY format.",
                    LOBDescvalidation: "Selection Required",
                    LOBDivvalidation: "Selection Required"
                }
            }).data("kendoValidator");

            if (validator !== null && $scope.showGrid) {
                if (validator.validate()) {
                    var rateMatterID = $('#rateMatterID')[0].value;
                    if (rateMatterID !== "0") {
                        $.ajax({
                            url: GetMatterAPI,
                            data: {
                                iEnvId: localStorageService.get("userProfileData").EnvId,
                                iMatterId: rateMatterID
                            },
                            dataType: "json",
                            async: true,
                            success: function (result) {
                                if (result[0] == "0") {
                                    showLssMessage($scope.Labels.Title, $scope.Labels.Msg1);
                                }
                                else {
                                    var rateDivision = $('#rateDivision')[0].value
                                    var rateLOB = $('#rateLOB')[0].value
                                    if ((rateDivision === "") && (rateLOB === "")) {
                                        $scope.IsWrongCombination = false;
                                        $('#rateMatterID')[0].value = rateMatterID;
                                        $scope.listViewTimekeeper.dataSource.sync();
                                        $scope.loadGrid();
                                    }
                                    else {
                                        bootbox.dialog({
                                            message: $scope.Labels.ErrorAddingTK,
                                            title: $scope.Labels.Title,
                                            buttons: {
                                                Yes: {
                                                    label: "Yes",
                                                    callback: function () {
                                                        $scope.IsWrongCombination = true;
                                                        $scope.listViewTimekeeper.dataSource.sync();
                                                        $scope.loadGrid();
                                                    }
                                                },
                                                No: {
                                                    label: "No",
                                                    callback: function () {
                                                        $scope.IsWrongCombination = false;
                                                        $('#rateMatterID')[0].value = "0";
                                                        $scope.listViewTimekeeper.dataSource.sync();
                                                        $scope.loadGrid();
                                                    }
                                                }
                                            }
                                        });
                                    }

                                }

                            }
                        });
                    }
                    else {
                        $scope.listViewTimekeeper.dataSource.sync();
                        $scope.loadGrid();
                    }
                }
            } else {
                validator = $("#addRateListView").kendoValidator({
                    rules: {
                        greaterdate: function (input) {
                            if (input.is("[name='rateEffectiveDate']"))
                                $scope.EffectiveDate = input[0].value;
                            if (input.is("[name='ExpirationDate']") && $scope.EffectiveDate !== "" && $scope.EffectiveDate !== undefined &&
                                $('#ExpirationDate')[0].value !== "" && isValidDate(input[0].value) && $('#ExpirationDate')[0].value !== undefined) {
                                if (kendo.parseDate($scope.EffectiveDate) > kendo.parseDate($('#ExpirationDate')[0].value)) {
                                    return false;
                                }
                            }
                            return true;
                        },
                        ExpirationDateFormat: function (input) {
                            if (input.is("[name='ExpirationDate']") && input[0].value != "" && !isValidDate(input[0].value)) {
                                return false;
                            }
                            return true;
                        },
                        expirationdatevalidation: function (input) {
                            if (input.is("[name='ExpirationDate']") && input[0].value === "") {
                                return false;
                            }
                            return true;
                        },
                        LOBDivvalidation: function (input) {
                            if (input.is("[name='rateDivision']") && input[0].value === "" && $scope.isRateDivRequired) {
                                if ($scope.ParentCompanyName.toUpperCase() === "PMAIC") {
                                    if ($('#rateMatterID')[0].value === "0") {
                                        return false;
                                    }
                                } else {
                                    return false;
                                }
                            }
                            return true;
                        },
                        LOBDescvalidation: function (input) {
                            if (input.is("[name='rateLOB']") && input[0].value === "" && $scope.isRateLOBRequired && $('#rateMatterID')[0].value === "0") {
                                return false;
                            }
                            return true;
                        },
                    },
                    messages: {
                        greaterdate: "Expiration Date can not be less than the Effective Date.",
                        expirationdatevalidation: "Expiration date is required.",
                        ExpirationDateFormat: "Date must be in MM/DD/YYYY format.",
                        LOBDescvalidation: "Selection Required",
                        LOBDivvalidation: "Selection Required"
                    }
                }).data("kendoValidator");

                if (validator.validate()) {
                    $scope.rateDetailCompanySourceNew.sync();
                }
            }
        });

        this.element.find(".k-cancel-buttonR").unbind('click');
        this.element.find(".k-cancel-buttonR").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            $scope.addRateListView.cancel();
        });

        this.element.find(".k-delete-buttonR").unbind('click');
        this.element.find(".k-delete-buttonR").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var dataItem = $scope.listViewTimekeeper.dataSource.at(0);
            $scope.listViewTimekeeper.dataSource.remove(dataItem);
            $scope.listViewTimekeeper.dataSource.sync();
        });

        $scope.showNewEmployee = false;
        $scope.showGlobalRate = false;
        $scope.checkboxModel.AddAnotherEmployee = false;
        $scope.checkboxModel.AddTkRates = true;

        if (event.model.id != null) {
            $scope.detailsCompanyId = parseInt(event.model.CompanyID);
            $scope.detailsOfficeId = event.model.FirmOfficeId;
            $scope.detailsEmployeeId = event.model.TimekeeperEmployeeID;

            $scope.detailsDivisionId = event.model.DivisionID;
            $scope.detailsDivisionOfficeId = event.model.DivisionOfficeID;
            $scope.detailsLOB = event.model.LobCD;
            $scope.detailsLOBType = event.model.FOLOBCd;
        } else {
            $scope.detailsCompanyId = null;
            $scope.detailsOfficeId = null;
            $scope.detailsEmployeeId = null;
        }

        $scope.rateLawFirmCtrl = this.element.find('#rateLawFirmComboBox').data("kendoComboBox");
        $scope.rateLawFirmCtrl.unbind("dataBound");
        $scope.rateLawFirmCtrl.unbind('change');
        $scope.rateLawFirmCtrl.bind('change', $scope.rateLawFirmComboBoxChange);
        $('#rateLawFirmComboBox').data("kendoComboBox").list.width("auto");

        $scope.rateOfficeCtrl = this.element.find('#rateOfficeComboBox').data("kendoComboBox");
        $scope.rateEmployeeCtrl = this.element.find('#rateEmployeeComboBox').data("kendoComboBox");

        $scope.rateLawFirmCtrl.bind("dataBound", $scope.lawFirmCtrlDataBound);

        $('#rateEmployeeComboBox').data("kendoComboBox").list.width("auto");
        $scope.rateOfficeCtrl.bind('change', $scope.rateOfficeComboBoxChange);
        $scope.rateOfficeCtrl.bind("dataBound", $scope.rateOfficeCtrlDataBound);
        $scope.rateEmployeeCtrl.bind("dataBound", $scope.rateEmployeeCtrlDataBound);
        $scope.rateEmployeeCtrl.bind('select', $scope.rateEmployeeComboBoxSelect);
        $scope.rateEmployeeCtrl.unbind('change');
        $scope.rateEmployeeCtrl.bind('change', function (e) {
            if (typeof $scope.rateEmployeeCtrl.selectedIndex === 'undefined' || $scope.rateEmployeeCtrl.selectedIndex === -1 || $scope.rateEmployeeCtrl.value() === "") {
                $scope.rateEmployeeCtrl.selectedIndex = -1;
                $scope.rateEmployeeCtrl.value("");
            }
        });

        $scope.closeFilter();
        this.element.find("#rateMatterID").kendoNumericTextBox({
            format: "#",
            min: 0,
            decimals: 0,
            spinners: false
        });

        this.element.find("#rateHourlyRate").kendoNumericTextBox({
            format: "n2",
            min: 0,
            spinners: false,
            change: function () {
                $scope.TKApprovalIndicator = 'N';
                if (!$scope.disableLawfirm) {
                    $scope.TKApprovalIndicator = 'Y';
                }

                $("#ApprovalIndicatorY").click();
            }
        });

        this.element.find("#rateEffectiveDate").kendoDatePicker({
            format: "MM/dd/yyyy",
            change: function () {

                $scope.TKApprovalIndicator = 'N';
                if (!$scope.disableLawfirm) {
                    $scope.TKApprovalIndicator = 'Y';
                }

                $("#ApprovalIndicatorY").click();
            }
        });

        $scope.rateDivisionCtrl = this.element.find("#rateDivision").data("kendoComboBox");
        $scope.rateDivisionOfficeCtrl = this.element.find("#rateDivisionOffice").data("kendoComboBox");
        if (!$scope.isArchDivAdmin) {
            var sourceDivision1 = {
                transport: {
                    read: {
                        url: timekeeperDivisionListAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            empId: localStorageService.get("userProfileData").EmployeeId
                        }
                    }
                }
            };
        }
        else {
            var compSource = [];
            compSource.push({
                "DivisionID": localStorageService.get("userProfileData").CompanyId, DivisionName: localStorageService.get("userProfileData").CompanyName
            });
            sourceDivision1 = compSource;
            $scope.rateDivisionCtrl.value(localStorageService.get("userProfileData").CompanyId);
            $scope.rateDivisionComboBoxChange();
        }
        $scope.rateDivisionCtrl.setDataSource(sourceDivision1);
        $scope.rateDivisionCtrl.bind('change', $scope.rateDivisionComboBoxChange);


        $('#rateDivision').data("kendoComboBox").list.width("auto");

        $scope.rateDivisionCtrl.bind("dataBound", function (e) {
            if ((this.dataSource.data().length > 0) && $scope.detailsDivisionId !== null) {
                this.select(function (dataItem) {
                    return dataItem.DivisionID === $scope.detailsDivisionId;
                });
                this.trigger("change");
            }
        });

        $scope.rateLOBCtrl = this.element.find("#rateLOB").data("kendoComboBox");

        var sourceLOB = {
            transport: {
                read: {
                    url: lawfirmLOBAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        iMatterId: -1,
                        iDivisionId: $("#rateDivision").data("kendoComboBox").value() || -1
                    }
                }
            }
        };

        $scope.rateLOBCtrl.setDataSource(sourceLOB);
        $scope.rateLOBCtrl.bind("dataBound", function (e) {
            if ((this.dataSource.data().length > 0) && $scope.detailsLOB !== null) {
                this.select(function (dataItem) {
                    return dataItem.LineOfBusinessCode === $scope.detailsLOB;
                });
                this.trigger("change");
            }
        });

        $scope.rateLOBCtrl.unbind('change');
        $scope.rateLOBCtrl.bind('change', function (e) {
            $scope.newLOB = this.value();
        });


        $scope.rateLOBTypeCtrl = this.element.find("#rateLOBType").data("kendoComboBox");
        var sourceLOBTypeCodes = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmLOBTypeCodesAPI,
                        data: { iEnvID: localStorageService.get("userProfileData").EnvId },
                        dataType: "json",
                        success: function (result) {
                            result[0].LawFirmLOBTypeDesc = "No Selection";
                            options.success(result);
                        }
                    });
                }
            }
        };
        $scope.rateLOBTypeCtrl.setDataSource(sourceLOBTypeCodes);
        $scope.rateLOBTypeCtrl.unbind('change');
        $scope.rateLOBTypeCtrl.bind('change', function (e) {
            if (typeof $scope.rateLOBTypeCtrl.selectedIndex === 'undefined' || $scope.rateLOBTypeCtrl.selectedIndex === -1 || $scope.rateLOBTypeCtrl.value() === "") {
                $scope.rateLOBTypeCtrl.selectedIndex = -1;
                $scope.rateLOBTypeCtrl.value("");
            }
        });

        $scope.rateLOBTypeCtrl.bind("select", function (e) {
            $scope.rateLOBTypePreviousValue = e.sender.element[0].value;
        });
        $scope.rateLOBTypeCtrl.bind("change", function (e) {
            if (typeof $scope.rateLOBTypePreviousValue !== 'undefined') {
                bootbox.dialog({
                    message: $scope.Labels.DialogUpdateQuestion,
                    title: $scope.Labels.Title,
                    buttons: {
                        Yes: { label: $scope.Labels.Yes },
                        No: {
                            label: $scope.Labels.No,
                            callback: function () {
                                $scope.rateLOBTypeCtrl.select(function (dataItem) {
                                    return dataItem.LawFirmLOBTypeId === $scope.rateLOBTypePreviousValue;
                                });
                            }
                        }
                    }
                });
            }
        });

        $scope.rateTKCatCodeCtrl = this.element.find("#rateTKCategoryCode").data("kendoComboBox");

        var sourceTKCatCode = {
            transport: {
                read: {
                    url: lawfirmTKCatCodeAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId
                    }
                }
            },
            requestEnd: function (e) {
                if ($scope.ParentCompanyName.toUpperCase().indexOf("INTACT") >= 0) {
                    var removeIndex = e.response.map(function (item) { return item.TimekeeperCategoryCode; }).indexOf('UNSPE');
                    e.response.splice(removeIndex, 1);
                    removeIndex = e.response.map(function (item) { return item.TimekeeperCategoryCode; }).indexOf('ESI M');
                    e.response.splice(removeIndex, 1);
                }
            }
        };


        $scope.rateTKCatCodeCtrl.setDataSource(sourceTKCatCode);
        $scope.rateTKCatCodeCtrl.unbind('change');
        $scope.rateTKCatCodeCtrl.bind('change', function (e) {
            if (typeof $scope.rateLOBTypeCtrl.selectedIndex === 'undefined' || $scope.rateTKCatCodeCtrl.selectedIndex === -1 || $scope.rateTKCatCodeCtrl.value() === "") {
                $scope.rateTKCatCodeCtrl.selectedIndex = -1;
                $scope.rateTKCatCodeCtrl.value("");
            }
        });
    };

    $scope.globalRateListViewOnEdit = function (event) {
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        $scope.showNewOffice = false;
        $scope.closeFilter();
        $scope.globalRateLawFirmCtrl = this.element.find('#globalRateLawFirmComboBox').data("kendoComboBox");
        $scope.globalRateLawFirmCtrl.unbind('change');
        $scope.globalRateLawFirmCtrl.bind('change', $scope.globalRateLawFirmComboBoxChange);
        $scope.globalRateLawFirmCtrl.bind("dataBound", function () {
            if ($scope.disableLawfirm) {
                this.select(this.ul.children().eq(0));
                this.close();
                this.trigger("change");
            }
        });
        $scope.globalRateOfficeCtrl = this.element.find('#globalRateOfficeComboBox').data("kendoComboBox");
        $scope.globalRateOfficeCtrl.bind("dataBound", $scope.globalRateOfficeCtrlDataBound);
        $scope.globalRateLawFirmCtrl.dataSource.read();
        $('#globalRateLawFirmComboBox').data("kendoComboBox").list.width("auto");

        this.element.find("#globalRateHourlyRate").kendoNumericTextBox({
            format: "n2",
            min: 0,
            spinners: false
        });

        if (typeof this.element.find("#globalRateEffectiveDate").data("kendoDatePicker") === 'undefined') {
            this.element.find("#globalRateEffectiveDate").kendoDatePicker({
                format: "MM/dd/yyyy"
            });
        }

        $scope.rateDivisionCtrl = this.element.find("#globalRateDivision").data("kendoComboBox");
        $('#globalRateDivision').data("kendoComboBox").list.width("auto");

        if (!$scope.isArchDivAdmin) {
            var sourceDivision = {
                transport: {
                    read: {
                        url: lawfirmDivisionAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            sNonPanel: 'N'
                        }
                    }
                }
            };
        }
        else {
            var compSource = [];
            compSource.push({
                "DivisionID": localStorageService.get("userProfileData").CompanyId, "DivisionName": localStorageService.get("userProfileData").CompanyName
            });
            sourceDivision = compSource;
            $scope.rateDivisionCtrl.value(localStorageService.get("userProfileData").CompanyId);
        }

        $scope.rateDivisionCtrl.setDataSource(sourceDivision);

        $scope.rateTKCatCodeCtrl = this.element.find("#globalRateTKCategoryCode").data("kendoComboBox");

        var sourceTKCatCode = {
            transport: {
                read: {
                    url: lawfirmTKCatCodeAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId
                    }
                }
            },
            requestEnd: function (e) {
                if (typeof e.response !== 'undefined') {
                    e.response.unshift({ "TimekeeperCategoryCode": "", "TimekeeperCategoryDesc": $scope.Labels.PlaceholderAll });
                }
            }
        };

        $scope.rateTKCatCodeCtrl.setDataSource(sourceTKCatCode);
        $scope.rateTKCatCodeCtrl.bind('select', $scope.globalRateTKCatCodeComboBoxChange);
        $scope.rateTKCatCodeCtrl.bind('dataBound', function (e) { $scope.rateTKCatCodeCtrl.select(0); });

        $scope.globalRateLOBCdCtrl = this.element.find("#globalRateLOBCd").data("kendoComboBox");

        var sourceGlobalLOBCodes = {
            transport: {
                read: {
                    url: lawfirmLOBAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        iMatterId: -1,
                        iDivisionId: -1
                    }
                }
            },
            requestEnd: function (e) {
                if (typeof e.response !== 'undefined') {
                    e.response.unshift({ "LineOfBusinessCode": "", "LineOfBusinessDesc": $scope.Labels.PlaceholderAll });
                }
            }
        };

        $scope.globalRateLOBCdCtrl.setDataSource(sourceGlobalLOBCodes);
        $scope.globalRateLOBCdCtrl.bind('select', $scope.globalRateLOBCdComboBoxChange);
        $scope.globalRateLOBCdCtrl.bind('dataBound', function (e) { $scope.globalRateLOBCdCtrl.select(0); });
    };

    $scope.Data = {};
    $scope.Data.ExpirationDate = "12/31/2049"

    $scope.employeeDetailCompanySourceNew = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                e.data.models[0].CompanyID = $scope.EmployeeLawFirmCtrl.dataItem().LawFirmID;
                e.data.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                e.data.models[0].OfficeID = $scope.EmployeeOfficeCtrl.dataItem().OfficeID;
                e.data.models[0].Office = $scope.EmployeeOfficeCtrl.dataItem().Office;
                if (e.data.models[0].EmpStatus === "") {
                    e.data.models[0].EmpStatus = "A";
                }
                e.data.models[0].LocaleId = e.data.models[0].LocaleId == "" ? "1" : e.data.models[0].LocaleId;
                var adDate = typeof e.data.models[0].BarAdmittanceDate === 'undefined' ? "" : kendo.parseDate(e.data.models[0].BarAdmittanceDate);
                e.data.models[0].BarAdmittanceDate = kendo.toString(adDate, "MM-dd-yyyy");
                e.data.models[0].YearsOfExperience = e.data.models[0].YearsOfExperience == "" ? "0" : e.data.models[0].YearsOfExperience;
                e.data.models[0].EmpGenderID = $('#EmployeeGender_null').data("kendoComboBox").value();
                e.data.models[0].EmpGenderDesc = $('#EmployeeGender_null').data("kendoComboBox").text();
                e.data.models[0].EmpEthnicityID = $('#EmployeeEthnicity_null').data("kendoComboBox").value();
                e.data.models[0].EmpEthnicityDesc = $('#EmployeeEthnicity_null').data("kendoComboBox").text();

                var SelectedOtherTKItems = $('#EmpOtherTkitems_').data('kendoMultiSelect').value();
                e.data.models[0].EmpOtherTkData = [];
                for (var i = 0; i < SelectedOtherTKItems.length; i++) {
                    var ValTK = "" + SelectedOtherTKItems[i];
                    e.data.models[0].EmpOtherTkData.push({
                        EmpOtherTkID: ValTK
                    })
                }

                $.ajax({
                    url: addLawFirmEmployeeAPI,
                    data: { iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: null, LawfirmEmployee: JSON.stringify(e.data.models[0]) },
                    dataType: "json",
                    success: function (result) {
                        showLssNotification('', 'Data saved successfully', 'success');
                        localStorageService.add("cDirty", 'false');
                        if (result !== "-1" && result !== "-2" && result !== "-4") {
                            $scope.cleanUpAfterAddEmployee();
                            if ($scope.checkboxModel.AddAnotherEmployee) {
                                $scope.addEmployee();
                            } else if ($scope.checkboxModel.AddTkRates) {
                                localStorageService.add("TimekeeperInit", e.data.models[0].TimekeeperInit);
                                $scope.addRate(e.data.models[0].CompanyID, e.data.models[0].OfficeID, e.data.models[0].LastName + ', ' + e.data.models[0].FirstName + ' ' + e.data.models[0].MidInitial);
                            }
                        }
                        else if (result === "-1") {
                            showLssMessage($scope.LabelsLF.ErrorTitle, $scope.LabelsLF.Msg7);
                        }
                        else if (result === "-2") {
                            showLssMessage($scope.LabelsLF.ErrorTitle, $scope.LabelsLF.Msg3);
                        }
                        else if (result === "-4") {
                            showLssMessage($scope.LabelsLF.ErrorTitle, $scope.LabelsLF.Msg3);
                        }
                    },
                    error: function (result) {
                        $scope.cleanUpAfterAddEmployee();
                    }
                });
            }
        },
        batch: true,
        schema: {
            data: "EmployeeData",
            model: {
                id: "EmployeeID",
                fields: {
                    FirstName: { type: "string" },
                    MidInitial: { type: "string" },
                    LastName: { type: "string" },
                    UserID: { type: "string" },
                    TimekeeperInit: { type: "string" },
                    Title: { type: "string" },
                    EmpStatus: { type: "string" },
                    UserGroupCode: { type: "string" },
                    Phone: {
                        type: "string",
                        validation: {
                            phonevalidation: function (input) {
                                if (input.is("[name='Phone']") && input[0].value !== '') {
                                    if (input.is("[name='Phone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                        return false;
                                    }
                                }
                                return true;
                            }
                        }
                    },
                    CellPhone: {
                        type: "string",
                        validation: {
                            cellphonevalidation: function (input) {
                                if (input.is("[name='CellPhone']") && input[0].value !== '') {
                                    if (input.is("[name='CellPhone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                        return false;
                                    }
                                }
                                return true;
                            }
                        }
                    },
                    Fax: {
                        type: "string",
                        validation: {
                            faxvalidation: function (input) {
                                if (input.is("[name='Fax']") && input[0].value !== '') {
                                    if (input.is("[name='Fax']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                        return false;
                                    }
                                }
                                return true;
                            }
                        }
                    },
                    CatgCode: { type: "string" },
                    PrimaryContact: { type: "string" },
                    Email: { type: "string" },
                    Culture: { type: "string" },
                    BillingContact: { type: "string" },
                    CompanyID: { type: "string" },
                    EmpCode: { type: "string" },
                    EmployeeID: { editable: false, nullable: true },
                    EmpManagerID: { type: "string" },
                    OfficeID: { type: "string" },
                    LoginStatusCode: { type: "string" },
                    UserIDBO: { type: "string" },
                    PasswordBO: { type: "string" },
                    LocaleId: { type: "string" },
                    ResetPWD: { type: "string" },
                    BarAdmittanceDate: {
                        type: "date"
                    },
                    YearsOfExperience: {
                        type: "number"
                    },
                    EmployeeRNo: { type: "string" }
                }
            }
        }
    });

    var validator = $("#addRateListView").kendoValidator({
        rules: {
            greaterdate: function (input) {
                if (input.is("[name='rateEffectiveDate']"))
                    $scope.EffectiveDate = input[0].value;
                if (input.is("[name='ExpirationDate']") && $scope.EffectiveDate !== "" && $scope.EffectiveDate !== undefined &&
                    $('#ExpirationDate')[0].value !== "" && isValidDate(input[0].value) && $('#ExpirationDate')[0].value !== undefined) {
                    if (kendo.parseDate($scope.EffectiveDate) > kendo.parseDate($('#ExpirationDate')[0].value)) {
                        return false;
                    }
                }

                return true;
            },
            expirationdatevalidation: function (input) {
                if (input.is("[name='ExpirationDate']") && input[0].value === "") {
                    return false;
                }
                return true;
            },
            ExpirationDateFormat: function (input) {
                if (input.is("[name='ExpirationDate']") && input[0].value != "" && !isValidDate(input[0].value)) {
                    return false;
                }
                return true;
            }
        },
        messages: {
            greaterdate: "Expiration Date can not be less than the Effective Date.",
            expirationdatevalidation: "Expiration date is required.",
            ExpirationDateFormat: "Date must be in MM/DD/YYYY format."
        }
    }).data("kendoValidator");

    $scope.rateDetailCompanySourceNew = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                e.data.models[0].EmployeeID = $scope.rateEmployeeCtrl.dataItem().EmployeeID;
                e.data.models[0].ApprovalIndicator = $scope.TKApprovalIndicator;

                var effDate = kendo.parseDate(e.data.models[0].EffectiveDate);
                e.data.models[0].EffectiveDate = kendo.toString(effDate, "MM/dd/yyyy");

                var ExpDate = kendo.parseDate(e.data.models[0].ExpirationDate);
                e.data.models[0].ExpirationDate = kendo.toString($scope.Data.ExpirationDate, "MM/dd/yyyy");

                e.data.models[0].DivisionID = (typeof $scope.rateDivisionCtrl.dataItem() !== 'undefined')
                    ? $scope.rateDivisionCtrl.dataItem().DivisionID
                    : 0;
                e.data.models[0].DivisionOfficeID = (typeof $scope.rateDivisionOfficeCtrl.dataItem() !== 'undefined')
                    ? $scope.rateDivisionOfficeCtrl.dataItem().OfficeID
                    : 0;
                e.data.models[0].FirmOfficeId = $scope.rateOfficeCtrl.dataItem().OfficeID;
                e.data.models[0].LobCD = (typeof $scope.rateLOBCtrl.dataItem() !== 'undefined')
                    ? $scope.rateLOBCtrl.dataItem().LineOfBusinessCode
                    : "";
                e.data.models[0].TimekeeperCategoryCode = (typeof $scope.rateTKCatCodeCtrl.dataItem() !== 'undefined')
                    ? $scope.rateTKCatCodeCtrl.dataItem().TimekeeperCategoryCode
                    : "";
                if ($scope.disableLawfirm)
                    e.data.models[0].FOLOBCd = -1;
                else {
                    e.data.models[0].FOLOBCd = (typeof $scope.rateLOBTypeCtrl.dataItem() !== 'undefined')
                        ? $scope.rateLOBTypeCtrl.dataItem().LawFirmLOBTypeId
                        : -1;
                }
                if (typeof $scope.declineNotesTextArea !== 'undefined') {
                    e.data.models[0].DeclineNotes = $scope.declineNotesTextArea;
                }

                if (validator.validate()) {
                    if (isValidDate(e.data.models[0].EffectiveDate) && isValidDate(e.data.models[0].ExpirationDate)) {
                        if (e.data.models[0].MatterID !== 0) {
                            if ((e.data.models[0].DivisionID === 0) && (e.data.models[0].LobCD === "")) {
                                e.data.models[0].DivisionID = 0;
                                e.data.models[0].DivisionOfficeID = 0;
                                e.data.models[0].LobCD = "";
                                e.data.models[0].FOLOBCd = -1;
                                $scope.ExecuteAddTKRate(e.data.models[0]);
                            }
                            else {
                                bootbox.dialog({
                                    message: $scope.Labels.ErrorAddingTK,
                                    title: "",
                                    buttons: {
                                        Yes: {
                                            label: "Yes",
                                            callback: function () {
                                                e.data.models[0].DivisionID = 0;
                                                e.data.models[0].DivisionOfficeID = 0;
                                                e.data.models[0].LobCD = "";
                                                e.data.models[0].FOLOBCd = -1;
                                                $scope.ExecuteAddTKRate(e.data.models[0]);
                                            }
                                        },
                                        No: {
                                            label: "No",
                                            callback: function () {
                                                e.data.models[0].MatterID = 0;
                                                $scope.setTKFromModel = true;
                                                $scope.previousTKModel = angular.extend({
                                                }, e.data.models[0]);
                                                $scope.addRateListView.edit($scope.addRateListView.element.children().first());
                                            }
                                        }
                                    }
                                });
                            }
                        }
                        else {
                            if (e.data.models[0].FOLOBCd == "0") {
                                e.data.models[0].FOLOBCd = "-1";
                            }
                            $scope.ExecuteAddTKRate(e.data.models[0]);
                        }
                    }
                    else {
                        bootbox.dialog({
                            message: "Please enter valid date in MM/DD/YYYY format.",
                            title: "TimeKeeper Rates Maintenance",

                        });
                    }
                }
            }
        },
        batch: true,
        schema: {
            data: "RateData",
            model: {
                id: "RateID",
                fields: {
                    DivisionID: { type: "string" },
                    DivisionOfficeID: { type: "string" },
                    LobCD: { type: "string" },
                    MatterID: { type: "number" },
                    HourlyRate: { type: "number" },
                    EffectiveDate: {
                        type: "string",
                        validation: {
                            required: true,
                            effectivedatevalidation: function (input) {
                                if (input.is("[name='rateEffectiveDate']") && input[0].value === "") {
                                    input.attr("k-effectivedatevalidation-msg", $scope.Labels.ValidationEffDtReq);
                                    return false;
                                }

                                return true;
                            }
                        }
                    },
                    ExpirationDate: {
                        type: "string",
                        defaultValue: "12/31/2049",
                        validation: {
                            required: true,
                            expirationdatevalidation: function (input) {
                                if (input.is("[name='ExpirationDate']") && input[0].value === "") {
                                    input.attr("k-expirationdatevalidation-msg", "Expiration date is required.");
                                    return false;
                                }

                                return true;
                            },
                            expirationDateRange: function (input) {
                                if (input.is("[name='ExpirationDate']") && $('#rateEffectiveDate')[0].value !== "" && $('#rateEffectiveDate')[0].value !== undefined &&
                                    $('#ExpirationDate')[0].value !== "" && $('#ExpirationDate')[0].value !== undefined) {
                                    if (kendo.parseDate($('#rateEffectiveDate')[0].value) > kendo.parseDate($('#ExpirationDate')[0].value)) {
                                        input.attr("k-expirationdatevalidation-msg", "Expiration date can not be less than the Effective date.");
                                        return false;
                                    }
                                }

                                return true;
                            },
                        }
                    },
                    ApprovalIndicator: { type: "string" },
                    TimekeeperCategoryCode: {
                        type: "string",
                        validation: {
                            required: true,
                            tkcatvalidation: function (input) {
                                if (input.is("[id='rateTKCategoryCode']") && input[0].value === "") {
                                    input.attr("k-invalid-msg", $scope.Labels.ValidationTkCatCdReq);
                                    return false;
                                }
                                return true;
                            }
                        }
                    },
                    TimekeeperEmployeeID: { type: "string" },
                    FOLOBCd: { type: "string", },
                    FirmOfficeId: { type: "string" },
                    DeclineNotes: { type: "string" },
                    RateID: { editable: false, nullable: true }
                }
            }
        }
    });

    $scope.ExecuteAddTKRate = function (model) {
        $.ajax({
            url: addLawfirmTKRateAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                sLoggedInEmpId: localStorageService.get("userProfileData").EmployeeId,
                LawfirmTKRate: JSON.stringify(model)
            },
            dataType: "json",
            success: function (result) {

                switch (result) {
                    case "INVALID":
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg1);
                        break;
                    case "MATTER_FIRM_COMBINATION_INVALID":
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg2);
                        break;
                    default:
                        localStorageService.add("cDirty", 'false');
                        showLssNotification('', 'Data saved successfully', 'success');
                        $scope.cleanUpAfterAddRate();
                        if ($scope.checkboxModel.AddAnotherEmployee) {
                            $scope.addEmployee();
                        } else if ($scope.checkboxModel.AddTkRates) {
                            $scope.addRate();
                        }
                        break;
                }
            },
            error: function (result) {

                showLssMessage($scope.LabelsLF.ErrorTitle, $scope.LabelsLF.Msg3)
            }
        });
    }

    $scope.globalRateUpdateDataSourceNew = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                e.data.models[0].LawFirmId = (typeof $scope.globalRateLawFirmCtrl.dataItem() !== 'undefined')
                    ? $scope.globalRateLawFirmCtrl.dataItem().LawFirmID
                    : 0;
                e.data.models[0].OfficeId = (typeof $scope.globalRateOfficeCtrl.dataItem() !== 'undefined')
                    ? $scope.globalRateOfficeCtrl.dataItem().OfficeID
                    : 0;
                e.data.models[0].TimekeeperCategoryCode = (typeof $scope.rateTKCatCodeCtrl.dataItem() !== 'undefined')
                    ? $scope.rateTKCatCodeCtrl.dataItem().TimekeeperCategoryCode
                    : "";
                var effDate = kendo.parseDate(e.data.models[0].EffectiveDate);
                e.data.models[0].EffectiveDate = kendo.toString(effDate, "MM-dd-yyyy");
                e.data.models[0].DivisionID = (typeof $scope.rateDivisionCtrl.dataItem() !== 'undefined')
                    ? $scope.rateDivisionCtrl.dataItem().DivisionID
                    : 0;

                e.data.models[0].LoBCd = (typeof $scope.globalRateLOBCdCtrl.dataItem() !== 'undefined')
                    ? $scope.globalRateLOBCdCtrl.dataItem().LineOfBusinessCode
                    : "";

                $.ajax({
                    url: updateTKGlobalRateAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        employeeId: localStorageService.get("userProfileData").EmployeeId,
                        lawFirmId: e.data.models[0].LawFirmId,
                        officeId: e.data.models[0].OfficeId,
                        tkCatCd: e.data.models[0].TimekeeperCategoryCode,
                        effectiveDate: e.data.models[0].EffectiveDate,
                        hourlyRate: e.data.models[0].HourlyRate,
                        divisionId: $scope.isArchDivAdmin ? localStorageService.get("userProfileData").CompanyId : e.data.models[0].DivisionID,
                        sLoBCd: e.data.models[0].LoBCd
                    },
                    dataType: "json",
                    success: function (result) {
                        localStorageService.add("cDirty", 'false');
                        showLssNotification('', 'Data saved successfully', 'success');
                        $scope.cleanUpAfterGlobalRate();
                    },
                    error: function (result) {
                        $scope.cleanUpAfterGlobalRate();
                    }
                });
            }
        },
        batch: true,
        schema: {
            model: {
                fields: {
                    LawFirmId: {
                        type: "string",
                        validation: {
                            required: true,
                            lawfirmvalidation: function (input) {
                                if (input.is("[id='globalRateLawFirmComboBox']") && input[0].value === "0") {
                                    return false;
                                }
                                return true;
                            }
                        }
                    },
                    OfficeId: { type: "string" },
                    TimekeeperCategoryCode: { type: "string" },
                    DivisionID: { type: "string" },
                    EffectiveDate: {
                        type: "string",
                        validation: {
                            required: true,
                            effectivedatevalidation: function (input) {
                                if (input.is("[name='globalRateEffectiveDate']") && input[0].value === "") {
                                    input.attr("k-effectivedatevalidation-msg", $scope.Labels.ValidationEffDtReq);
                                    return false;
                                }
                                return true;
                            }
                        }
                    },
                    HourlyRate: { type: "number" },
                    LoBCd: { type: "string" },
                }
            }
        }
    });

    $scope.addLawFirmDataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: activelawfirmAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId,
                        companyID: localStorageService.get("userProfileData").CompanyId,
                        companyCode: $scope.currentCompanyTypeCode
                    },
                    dataType: "json",
                    success: function (result) {
                        $scope.addLawfirmData = result;
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    });



    $scope.EmployeeLawFirmComboBoxChange = function (e) {
        if (typeof $scope.EmployeeLawFirmCtrl.selectedIndex === 'undefined' || $scope.EmployeeLawFirmCtrl.selectedIndex === -1 || $scope.EmployeeLawFirmCtrl.value() === "") {
            $scope.EmployeeLawFirmCtrl.selectedIndex = -1;
            $scope.EmployeeLawFirmCtrl.value("");

            $scope.EmployeeOfficeCtrl.setDataSource();
        }
        else {
            var companyID = $('#employeeLawFirmComboBox').data("kendoComboBox").value();
            if (companyID == 0) {
                $scope.EmployeeOfficeCtrl.setDataSource();
            }
            else {
                var dataSource = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: localStorageService.get("userProfileData").EnvId,
                                DivID: companyID,
                                EmpCode: localStorageService.get("userProfileData").EmployeeId
                            }
                        }
                    }
                });
                $scope.EmployeeOfficeCtrl.setDataSource(dataSource);
                $scope.EmployeeOfficeCtrl.input.attr("placeholder", $scope.Labels.PlaceholderNoSelection);
                $scope.EmployeeOfficeCtrl.value("");
            }
        }
    }

    $scope.logonStatusDataSource = new kendo.data.DataSource({
        data: [
            { LogonStatusID: "", LogonStatusName: $scope.Labels.None },
            { LogonStatusID: "A", LogonStatusName: $scope.Labels.TemplateLFStatusActive },
            { LogonStatusID: "I", LogonStatusName: $scope.Labels.TemplateLFStatusInactive },
            { LogonStatusID: "L", LogonStatusName: $scope.Labels.Locked }
        ]
    });


    $scope.LoginStatusCodeComboBoxChange = function (e) {
        var logonStatusVal = $('#LoginStatusCode').data("kendoComboBox").value();
        var label = $('#userIdLabel');
        if (logonStatusVal === "I" || logonStatusVal === "L") {
            document.getElementById('UserID').setAttribute('disabled', 'disabled');
            document.getElementById('UserID').removeAttribute('required');
            if (typeof label !== 'undefined' && label.hasClass('requiredFieldLabel')) {
                $('#userIdLabel').removeClass('requiredFieldLabel');
            }
            $("#UserID_validationMessage").hide();
        }
        else {
            $scope.ISLoginDetails = false;
            if (($scope.ParentCompanyName.toUpperCase().indexOf("MCIC") >= 0) && (($scope.currentCompanyTypeCode != 'D') || ($scope.currentUserGroupCode != 'ADMINISTRATOR'))) {
                $scope.ISLoginDetails = true;
            }
            else {
                document.getElementById('UserID').removeAttribute('disabled');
                document.getElementById('UserID').setAttribute('required', 'required');
            }
            if (typeof label !== 'undefined' && !label.hasClass('requiredFieldLabel')) {
                label.addClass('requiredFieldLabel');
            }
            $("#UserID_validationMessage").show();
        }
    }
    $scope.rateCultureComboBoxOnSelect = function (e) {
        if ($scope.showNewRate) {
            $scope.rateDetailCompanySourceNew.at(0).Culture = this.dataItem(e.item.index()).Culture;
            $scope.rateDetailCompanySourceNew.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.rateDetailCompanySourceNew.at(0).dirty = true;
        } else {
            $scope.lawfirmDetailrateSource.at(0).Culture = this.dataItem(e.item.index()).Culture;
            $scope.lawfirmDetailrateSource.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.lawfirmDetailrateSource.at(0).dirty = true;
        }
    }

    $scope.EmployeeCultureComboBoxOnSelect = function (e) {

        $scope.listViewEmployee.dataSource.at(0).Culture = this.dataItem(e.item.index()).Culture;
        $scope.listViewEmployee.dataSource.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
        $scope.listViewEmployee.dataSource.at(0).dirty = true;
    }

    $scope.sourceLawfirmType = new kendo.data.DataSource({
        data: localStorageService.get("commondata").LawfirmType
    });

    $scope.sourceLawfirmTypeByDiv = new kendo.data.DataSource({
        transport: {
            read: {
                url: timekeeperDivisionListAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    empId: localStorageService.get("userProfileData").EmployeeId
                }
            }
        }
    });

    $scope.changeLFType = function () {
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
        var lawfirmTypeCtrl = $(".lawfirmType").find('select').data("kendoComboBox").text();
        if (($scope.showLFByDiv && lawfirmTypeCtrl.toUpperCase() == 'NON-PANEL') || ($scope.showLFByDiv && $scope.ParentCompanyName == 'Crawford' && lawfirmTypeCtrl == 'Client')) {
            $scope.isShowLFByDiv = true;
        }
        else
            $scope.isShowLFByDiv = false;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.changeLFByDivision = function () {
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.SelectAllClick = function () {
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
        var required = $("#lawfirmByDivision").data("kendoMultiSelect");
        var values = $.map(required.dataSource.data(), function (dataItem) {
            return dataItem.DivisionID;
        });
        required.value(values);
        $scope.selectedIds = values;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.sourceCulture = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Culture
    });

    textAreaKeyUp = function (event) {
        $scope.textAreaTextLenght = event.target.value.length;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    AddComment = function (event) {
        var id = event.currentTarget.id.substring(7);
        var result = $.grep($scope.DeclineNotes, function (e) { return e.CommentId == id; });
        var declineNotesTextArea = $("#DeclineNotesTextArea");
        if (declineNotesTextArea[0].value.length < 2000) {
            var diff = 2000 - declineNotesTextArea[0].value.length;
            declineNotesTextArea[0].value += result[0].Comment.substring(0, diff);
            declineNotesTextArea.trigger('keyup');
        }
    }

    CancelAddComment = function () {
        $scope.declineNotesTextArea = '';

        if ($scope.initialAppIndVal == '' && previousApprovalInd == null) {
            $scope.TKApprovalIndicator = 'N';
            if (!$scope.disableLawfirm) {
                $scope.TKApprovalIndicator = 'Y';
            }
            $(".AppIndicator" + $scope.TKApprovalIndicator + 'null').prop('checked', true);
        }
        else if ($scope.initialAppIndVal != '') {
            $scope.initialAppIndVal.prop('checked', true);
            $scope.TKApprovalIndicator = $scope.initialTKApprovalInd;
            $scope.initialAppIndVal = '';
            $scope.initialTKApprovalInd = '';
        }
        else if (previousApprovalInd != null) {
            var selectedRow = $scope.theGrid.select();
            var item = $scope.theGrid.dataSource.getByUid(selectedRow[0].dataset.uid);
            item.set('ApprovalInd', previousApprovalInd);


        }
    }

    SaveAddComment = function () {
        var addDeclineNotes = $('#AddDeclineNotes');
        var declineNotesTextArea = addDeclineNotes.find('#DeclineNotesTextArea');

        if (declineNotesTextArea[0].value == "") {
            addDeclineNotes.find('#SaveBtn')[0].removeAttribute('data-dismiss');
            bootbox.dialog({
                message: "Decline Notes cannot be blank.",
                title: $scope.Labels.LegalSolutionsSuite,
            });
        }
        else {
            if ($scope.BulkDeclineClicked) {
                $scope.BulkDeclineClicked = false;
                $(addDeclineNotes.find('#SaveBtn')[0]).attr('data-dismiss', 'modal');
                var grid = $("#theGrid").data("kendoGrid");
                var allRows = grid.items();
                $.each(allRows, function (index, value) {
                    if (value.className.toLowerCase().endsWith('k-state-selected') && grid.dataItem(value).ApprovalInd === 'N') {
                        var effDate = kendo.parseDate(grid.dataItem(value).EffectiveDate);
                        effDate = kendo.toString(effDate, "MM-dd-yyyy");
                        var expDate = kendo.parseDate(grid.dataItem(value).ExpirationDate);
                        expDate = kendo.toString(expDate, "MM-dd-yyyy");

                        $.ajax({
                            url: updateTKDetailsAPI,
                            data: {
                                iEnvId: localStorageService.get("userProfileData").EnvId,
                                loggedInEmpId: localStorageService.get("userProfileData").EmployeeId,
                                timekeeperDetails: JSON.stringify({
                                    TKRateId: grid.dataItem(value).TKRateId,
                                    DivisionId: grid.dataItem(value).DivisionId,
                                    DivisionOfficeId: grid.dataItem(value).DivisionOfficeId,
                                    LOBCode: grid.dataItem(value).LOBCode,
                                    MatterId: grid.dataItem(value).MatterId,
                                    HourlyRate: grid.dataItem(value).HourlyRate,
                                    EffectiveDate: effDate,
                                    ApprovalInd: "D",
                                    TKCategoryCode: grid.dataItem(value).TKCategoryCode,
                                    EmployeeID: grid.dataItem(value).EmployeeID,
                                    FOLOBId: grid.dataItem(value).FOLOBId,
                                    OfficeID: grid.dataItem(value).OfficeID,
                                    DeclineNotes: declineNotesTextArea[0].value,
                                    ExpirationDate: expDate,
                                    RowNumber: grid.dataItem(value).RowNumber,
                                    TKName: grid.dataItem(value).TKName,
                                    CompanyID: grid.dataItem(value).CompanyID,
                                    CompanyName: grid.dataItem(value).CompanyName,
                                    OfficeName: grid.dataItem(value).OfficeName,
                                    FirstName: grid.dataItem(value).FirstName,
                                    MiddleInitial: grid.dataItem(value).MiddleInitial,
                                    LastName: grid.dataItem(value).LastName,
                                    EmployeeCD: grid.dataItem(value).EmployeeCD,
                                    Division: grid.dataItem(value).Division,
                                    DivisionOfficeName: grid.dataItem(value).DivisionOfficeName,
                                    ApprovalDate: grid.dataItem(value).ApprovalDate,
                                    ApprovalBy: grid.dataItem(value).ApprovalBy,
                                    LOBDescription: grid.dataItem(value).LOBDescription,
                                    FOLOB: grid.dataItem(value).FOLOB,
                                    CurrencyCode: grid.dataItem(value).CurrencyCode,
                                    CultureName: grid.dataItem(value).CultureName
                                })
                            },
                            async: false,
                            success: function () {

                                showLssNotification('', 'Data saved successfully', 'success');
                            }
                        });
                    }
                });

                $scope.theGrid.dataSource.page(1);
            }
            else {
                $(addDeclineNotes.find('#SaveBtn')[0]).attr('data-dismiss', 'modal');
                if (declineind === true) {

                    $scope.declineNotesTextArea = addDeclineNotes.find('#DeclineNotesTextArea')[0].value;// addDeclineNotes.find('#DeclineNotesTextArea').val();
                    declineind = false;
                }
                else {
                    var selectedRow = $scope.theGrid.select();
                    var item = $scope.theGrid.dataSource.getByUid(selectedRow[0].dataset.uid);
                    item.set('DeclineNotes', declineNotesTextArea[0].value);
                }
            }
        }
    }

    $scope.rateDivisionComboBoxChange = function (e) {
        var divisionID = this.value();
        $scope.newDivisionID = this.value();
        if (divisionID === 0) {
            $scope.rateDivisionOfficeCtrl.setDataSource();
        }
        else {
            var dataSource = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: lawfirmDivisionOfficeAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            iDivisionId: divisionID || 0,
                            iEmpId: localStorageService.get("userProfileData").EmployeeId
                        }
                    }
                }
            });
            $scope.rateDivisionOfficeCtrl.setDataSource(dataSource);
            $scope.rateDivisionOfficeCtrl.refresh();
            $scope.rateDivisionOfficeCtrl.input.attr("placeholder", $scope.Labels.PlaceholderAll);
            $scope.rateDivisionOfficeCtrl.bind("change", $scope.rateDivisionOfficeComboBoxChange);
            $scope.rateDivisionOfficeCtrl.bind("dataBound", function (e) {
                if ((this.dataSource.data().length > 0) && $scope.detailsDivisionOfficeId !== null) {
                    this.select(function (dataItem) {
                        return dataItem.OfficeID === $scope.detailsDivisionOfficeId;
                    });
                    this.trigger("change");
                }
                else {
                    if ($scope.newDivisionID === "") {
                        $scope.rateDivisionOfficeCtrl.text("");
                        $scope.rateDivisionOfficeCtrl.value("");
                        $scope.rateLOBCtrl.text("");
                        $scope.rateLOBCtrl.value("");
                    }
                    $scope.rateDivisionOfficeCtrl.select(0);
                }
            });
        }
        if (typeof divisionID !== undefined && divisionID !== "") {
            if ($scope.showNewRate) {
                $scope.rateDetailCompanySourceNew.at(0).DivisionID = divisionID;
                $scope.rateDetailCompanySourceNew.at(0).dirty = true;
            }
            else {
                $scope.timekeeperDetailTimekeeperSource.at(0).DivisionID = divisionID;
                $scope.timekeeperDetailTimekeeperSource.at(0).dirty = true;
            }
        }
        var sourceLOB = new kendo.data.DataSource({
            transport: {
                read: {
                    url: lawfirmLOBAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        iMatterId: -1,
                        iDivisionId: divisionID || -1
                    }
                }
            }
        });

        $scope.rateLOBCtrl.setDataSource(sourceLOB);
    }

    $scope.rateDivisionOfficeComboBoxChange = function (e) {
        var divisionOfficeID = $('#rateDivisionOffice').data("kendoComboBox").value();
        if (typeof divisionOfficeID !== undefined && divisionOfficeID !== "") {
            if ($scope.showNewRate) {
                $scope.rateDetailCompanySourceNew.at(0).DivisionOfficeID = divisionOfficeID;
                $scope.rateDetailCompanySourceNew.at(0).dirty = true;
            }
            else {
                $scope.timekeeperDetailTimekeeperSource.at(0).DivisionOfficeID = divisionOfficeID;
                $scope.timekeeperDetailTimekeeperSource.at(0).dirty = true;
            }
        }
    }

    $scope.rateTKCatCodeComboBoxChange = function (e) {
        if ($scope.showNewRate) {
            $scope.rateDetailCompanySourceNew.at(0).TimekeeperCategoryCode = this.dataItem(e.item.index()).TimekeeperCategoryCode;
            $scope.rateDetailCompanySourceNew.at(0).dirty = true;
        }
        else {
            $scope.timekeeperDetailTimekeeperSource.at(0).TimekeeperCategoryCode = this.dataItem(e.item.index()).TimekeeperCategoryCode;
            $scope.timekeeperDetailTimekeeperSource.at(0).dirty = true;
        }
    }

    $scope.globalRateTKCatCodeComboBoxChange = function (e) {
        $scope.globalRateUpdateDataSourceNew.at(0).TimekeeperCategoryCode = this.dataItem(e.item.index()).TimekeeperCategoryCode;
        $scope.globalRateUpdateDataSourceNew.at(0).dirty = true;
    }

    $scope.globalRateLOBCdComboBoxChange = function (e) {
        $scope.globalRateUpdateDataSourceNew.at(0).LoBCd = this.dataItem(e.item.index()).LineOfBusinessCode;
        $scope.globalRateUpdateDataSourceNew.at(0).dirty = true;
    }

    $scope.rateLawFirmComboBoxChange = function (companyID) {
        if (typeof $scope.rateLawFirmCtrl.selectedIndex === 'undefined' || $scope.rateLawFirmCtrl.selectedIndex === -1 || $scope.rateLawFirmCtrl.value() === "") {
            $scope.rateLawFirmCtrl.selectedIndex = -1;
            $scope.rateLawFirmCtrl.value("");

            $scope.rateOfficeCtrl.setDataSource();
            $scope.rateOfficeCtrl.dataSource.add({
                Office: "Must Select Law Firm First", OfficeID: "0"
            });
            $scope.rateOfficeCtrl.select(0);
        }
        else {
            var companyID = $('#rateLawFirmComboBox').data("kendoComboBox").value();
            if (companyID == 0) {
                $scope.rateOfficeCtrl.setDataSource();
                $scope.rateOfficeCtrl.dataSource.add({
                    Office: "Must Select Law Firm First", OfficeID: "0"
                });
                $scope.rateOfficeCtrl.select(0);
            }
            else {
                var dataSource = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: localStorageService.get("userProfileData").EnvId,
                                DivID: companyID,
                                EmpCode: localStorageService.get("userProfileData").EmployeeId
                            }
                        }
                    }
                });
                $scope.rateOfficeCtrl.setDataSource(dataSource);
                $scope.rateOfficeCtrl.refresh();
                $scope.rateOfficeCtrl.input.attr("placeholder", "No Selection");
                $scope.rateOfficeCtrl.value("");
            }
        }

        $('#TimekeeperName').val("");
    }

    $scope.rateOfficeComboBoxChange = function (e) {
        $('#TimekeeperName').val("");
        var companyID = $('#rateLawFirmComboBox').data("kendoComboBox").value();
        var officeID = $scope.rateOfficeCtrl.value();
        if (officeID == 0) {
            $scope.rateEmployeeCtrl.setDataSource();
            $scope.rateEmployeeCtrl.dataSource.add({
                EmployeeName: "Must Select Office First", EmployeeID: "0"
            });
            $scope.rateEmployeeCtrl.select(0);
        }
        else {
            var dataSource = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: lawfirmEmployeeAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            iCompanyId: companyID,
                            iOfficeId: officeID
                        }
                    }
                }
            });

            dataSource.read();
            $scope.rateEmployeeCtrl.setDataSource(dataSource);
            $scope.rateEmployeeCtrl.refresh();
            $scope.rateEmployeeCtrl.input.attr("placeholder", "No Selection");
            $scope.rateEmployeeCtrl.dataSource.insert(0, {
                EmployeeName: "No Selection", EmployeeID: "0"
            });
            $scope.rateEmployeeCtrl.select(-1);
        }
    }


    $scope.rateEmployeeCtrlDataBound = function () {
        if (this.dataSource.data().length > 0) {
            if ($scope.AddRateEmployee !== null && typeof $scope.AddRateEmployee !== 'undefined') {
                this.select(function (dataItem) {
                    return dataItem.EmployeeName === $scope.AddRateEmployee;
                });
            } else if ($scope.detailsEmployeeId !== null) {
                this.select(function (dataItem) {
                    return dataItem.EmployeeID === $scope.detailsEmployeeId;
                });
            }
            else {
                $('#rateTimekeeperName').val(this.dataSource.at(0).EmployeeName);
                $('#rateTimekeeperInitials').val(this.dataSource.at(0).EmployeeCD);
            }
            this.trigger("select");
        }
    }

    $scope.rateOfficeCtrlDataBound = function () {
        if (this.dataSource.data().length > 0) {
            if ($scope.AddRateOfficeId !== null && typeof $scope.AddRateOfficeId !== 'undefined') {
                this.select(function (dataItem) {
                    return dataItem.OfficeID === $scope.AddRateOfficeId;
                });
            } else if ($scope.detailsOfficeId !== null) {
                this.select(function (dataItem) {
                    return dataItem.OfficeID === $scope.detailsOfficeId;
                });
            }
            this.trigger("change");
        }
    }

    $scope.rateEmployeeComboBoxSelect = function (e) {
        if (typeof e.item !== 'undefined') {
            $('#rateTimekeeperInitials').val(this.dataItem(e.item.index()).EmployeeCD);
            $('#rateTimekeeperName').val(this.dataItem(e.item.index()).EmployeeName);
        }
        else if (typeof e.sender !== 'undefined' && e.sender.selectedIndex !== -1) {
            $('#rateTimekeeperInitials').val(this.dataItem(e.sender.selectedIndex).EmployeeCD);
            $('#rateTimekeeperName').val(this.dataItem(e.sender.selectedIndex).EmployeeName);
        }
    }

    $scope.globalRateLawFirmComboBoxChange = function (e) {
        if (typeof $scope.globalRateLawFirmCtrl.selectedIndex === 'undefined' || $scope.globalRateLawFirmCtrl.selectedIndex === -1 || $scope.globalRateLawFirmCtrl.value() === "") {
            $scope.globalRateLawFirmCtrl.selectedIndex = -1;
            $scope.globalRateLawFirmCtrl.value("");

            $scope.globalRateOfficeCtrl.setDataSource();
            $scope.globalRateOfficeCtrl.dataSource.add({
                Office: $scope.Labels.PlaceholderMustSelectLF, OfficeID: "0"
            });
            $scope.globalRateOfficeCtrl.select(0);
        }
        else {
            var companyID = $('#globalRateLawFirmComboBox').data("kendoComboBox").value();
            if (companyID == 0) {
                $scope.globalRateOfficeCtrl.setDataSource();
                $scope.globalRateOfficeCtrl.dataSource.add({
                    Office: $scope.Labels.PlaceholderMustSelectLF, OfficeID: "0"
                });
                $scope.globalRateOfficeCtrl.select(0);
            }
            else {
                var dataSource = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: localStorageService.get("userProfileData").EnvId,
                                DivID: companyID,
                                EmpCode: localStorageService.get("userProfileData").EmployeeId
                            }
                        }
                    }
                });
                $scope.globalRateOfficeCtrl.setDataSource(dataSource);
                $scope.globalRateOfficeCtrl.dataSource.read();
                $scope.globalRateOfficeCtrl.input.attr("placeholder", "No Selection");
                $scope.globalRateOfficeCtrl.value("");
            }
        }

    }
    $scope.globalRateOfficeCtrlDataBound = function () {
        if ((this.dataSource.data().length > 0) && ($scope.currentOfficeID !== null)) {
            this.select(function (dataItem) {
                return dataItem.OfficeID === $scope.currentOfficeID;
            });
            this.trigger("change");
        }
    }

    $scope.CheckboxChange = function (key) {
        switch (key) {
            case 'AddAnotherLawFirm':
                if ($scope.checkboxModel.AddAnotherLawFirm) {
                    $scope.checkboxModel.AddLawFirmOffice = false;
                }
                break;
            case 'AddLawFirmOffice':
                if ($scope.checkboxModel.AddLawFirmOffice) {
                    $scope.checkboxModel.AddAnotherLawFirm = false;
                }
                break;
            case 'AddAnotherOffice':
                if ($scope.checkboxModel.AddAnotherOffice) {
                    $scope.checkboxModel.AddLawFirmOfficeEmployees = false;
                }
                break;
            case 'AddLawFirmOfficeEmployees':
                if ($scope.checkboxModel.AddLawFirmOfficeEmployees) {
                    $scope.checkboxModel.AddAnotherOffice = false;
                }
                break;
            case 'AddAnotherEmployee':
                if ($scope.checkboxModel.AddAnotherEmployee) {
                    $scope.checkboxModel.AddTkRates = false;
                }
                break;
            case 'AddTkRates':
                if ($scope.checkboxModel.AddTkRates) {
                    $scope.checkboxModel.AddAnotherEmployee = false;
                }
                break;
        }
    }

    $scope.lawFirmListViewDataBound = function (e) {

    }

    $scope.employeeListViewDataBound = function (e) {

    }

    $scope.lawFirmListViewOnEdit = function (e) {
        this.element.find(".k-update-buttonLF").unbind('click');
        this.element.find(".k-update-buttonLF").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var validator = $(".lawfirm-details").kendoValidator({
                rules: {
                    ddlFirmCertitemsvalidation: function (input) {

                        if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                            if (input.is("[name='FirmCertitems']") && ($('#' + $.find("[name='FirmCertitems']")[0].id).data("kendoMultiSelect").value().length == 0)) {
                                return false;
                            }
                        }
                        return true;
                    },
                },
                messages: {
                    ddlFirmCertitemsvalidation: "Selection Required",
                }

            }).data("kendoValidator");
            if (validator !== null && $scope.showGrid) {
                if (validator.validate()) {
                    $scope.listViewLawFirm.dataSource.sync();
                    $scope.loadGrid();
                }
            } else {
                validator = $("#addRateListView").kendoValidator().data("kendoValidator");
                if (validator.validate()) {
                    $scope.rateDetailCompanySourceNew.sync();
                }
            }
        });

        this.element.find(".k-cancel-buttonLF").unbind('click');
        this.element.find(".k-cancel-buttonLF").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            $scope.listViewLawFirm.cancel();
        });

        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        $scope.showGlobalRate = false;
        $scope.closeFilter();
        $scope.listViewLawFirm = this;
        $scope.lawfirmDetailCompanyDataSource = this.dataSource;

        if (this.element.find("#StatusA")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'A';
        else if (this.element.find("#StatusI")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'I';
        else
            $scope.statusInitialValueOnLawFirmEdit = false;

        var payTypeCtrl = this.element.find("#pay").data("kendoComboBox");
        var payTypeVal = this.dataSource.at(0).PayType;
        payTypeCtrl.select(function (dataItem) {
            return dataItem.Paytype === payTypeVal;
        });

        payTypeCtrl.bind('select', $scope.PayTypeComboBoxOnSelect);
        $scope.countryCtrl = this.element.find(".country").find("select").data("kendoComboBox");
        var countryVal = this.dataSource.at(0).CountryCode;
        $scope.countryCtrl.select(function (dataItem) {
            return dataItem.CountryID === countryVal;
        });

        $scope.countryCtrl.bind('change', $scope.CountryComboBoxOnChange);
        $scope.countryCtrl.bind('select', $scope.CountryComboBoxOnSelect);
        $scope.stateCtrl = this.element.find(".state").find("select").data("kendoComboBox");
        var stateValue = this.dataSource.at(0).StateCode;
        var setState = true;
        $scope.stateCtrl.bind('dataBound', function () {
            if ($scope.showGrid || !setState) {
                if (this.dataSource.total() === 0) {
                    this.dataSource.insert(0, {
                        State: $scope.Labels.ValidationNoValidStates, StateId: "0"
                    });
                    this.select(0);
                }
                else {
                    this.input.attr("placeholder", $scope.Labels.ValidationSelectionReq);
                    this.value(null);
                }
            }
            if (setState) {
                setState = false;
                this.select(function (dataItem) {
                    return dataItem.StateCd === stateValue;
                });
            }
            $scope.EnableVerAddressBtn();
        });

        $scope.stateCtrl.bind('select', $scope.StateComboBoxOnSelect);

        $scope.stateCtrl.bind('change', function () {
            $scope.EnableVerAddressBtn('LAWFIRM');
        });
        $scope.CountryComboBoxOnChange();
        var cultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        var cultureVal = (this.dataSource.at(0).Culture === "") ? 'en-US' : this.dataSource.at(0).Culture;
        cultureCtrl.select(function (dataItem) {
            return dataItem.Culture === cultureVal;
        });

        cultureCtrl.bind('select', $scope.CultureComboBoxOnSelect);
        var mHRatingCtrl = this.element.find(".mHRating").find("select").data("kendoComboBox");
        var mHRatingVal = this.dataSource.at(0).MHRating;
        mHRatingCtrl.select(function (dataItem) {
            return dataItem.Code === mHRatingVal;
        });

        mHRatingCtrl.bind('select', $scope.MHRatingCtrlComboBoxOnSelect);
        var lawfirmTypeCtrl = this.element.find(".lawfirmType").find("select").data("kendoComboBox");
        var lawfirmTypeIdVal = this.dataSource.at(0).LawfirmTypeId;
        var lawfirmTypeDescVal = this.dataSource.at(0).LawfirmTypeDesc;
        lawfirmTypeCtrl.select(function (dataItem) {
            return (dataItem.Id === lawfirmTypeIdVal) || (dataItem.Desc === lawfirmTypeDescVal);
        });
        if ($scope.showLFByDiv && lawfirmTypeDescVal.toUpperCase() == 'NON-PANEL') {
            $scope.isShowLFByDiv = true;
        }
        else
            $scope.isShowLFByDiv = false;

        lawfirmTypeCtrl.bind('select', $scope.LawfirmTypeCtrlComboBoxOnSelect);
        $scope.selectedIds = this.dataSource.at(0).LFBYDIV.split(',');

        var checkInputs = function (elements) {
            elements.each(function () {
                var element = $(this);
                var input = element.children("input");

                input.prop("checked", element.hasClass("k-state-selected"));
            });
        };


        var sourceFirmCertification = new kendo.data.DataSource({
            transport: {
                read: {
                    url: GetLawFirmCertificationAPI,
                    data: { iEnvID: localStorageService.get("userProfileData").EnvId }
                },
            }
        });


        $scope.LFCertSelectedValues = [];
        $("#FirmCertitems_" + this.dataSource.at(0).FirmRNo).kendoMultiSelect({
            dataTextField: "LawFirmCertificationDesc",
            dataValueField: "LawFirmCertificationID",
            value: $scope.LFCertSelectedValues,
            dataSource: sourceFirmCertification,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.LawFirmCertificationDesc#",
            autoClose: false,
            change: function () {
                var ChooseNotAnsID = -1;

                for (i = 0; i < this.dataItems().length; i++) {
                    if (this.dataItems()[i].LawFirmCertificationDesc === 'Choose Not To Answer') {
                        ChooseNotAnsID = this.dataItems()[i].LawFirmCertificationID;
                    }
                }

                if (ChooseNotAnsID >= 0) {
                    var selVal = new Array(ChooseNotAnsID)
                    this.value(selVal);
                }

                var items = this.ul.find("li");
                checkInputs(items);
            }
        });


        angular.forEach(this.dataSource.at(0).LawFirmCertData, function (value, key) {
            $scope.LFCertSelectedValues.push(value.LawFirmCertificationID);
        });

        $('#FirmCertitems_' + this.dataSource.at(0).FirmRNo).data('kendoMultiSelect').value($scope.LFCertSelectedValues);

    }

    $scope.officeListViewOnEdit = function (e) {
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        $scope.showGlobalRate = false;
        $scope.closeFilter();
        $scope.listViewOffice = this;

        this.element.find(".k-update-buttonOf").unbind('click');
        this.element.find(".k-update-buttonOf").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var validator = $(".office-details").kendoValidator().data("kendoValidator");
            if (validator !== null && $scope.showGrid) {
                if (validator.validate()) {
                    $scope.listViewOffice.dataSource.sync();
                    $scope.loadGrid();
                }
            }
        });

        this.element.find(".k-cancel-buttonOf").unbind('click');
        this.element.find(".k-cancel-buttonOf").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            $scope.listViewOffice.cancel();
        });

        $scope.OfficeDetailDataSource = this.dataSource;
        $scope.stateOfficeCtrl = this.element.find(".state").find("select").data("kendoComboBox");

        if (this.element.find("#StatusOfficeA")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'A';
        else if (this.element.find("#StatusOfficeI")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'I';
        else
            $scope.statusInitialValueOnLawFirmEdit = false;

        if (typeof $scope.lawfirmDetailCompanySource !== 'undefined') {
            $scope.OfficeDetailDataSource.at(0).OfficeTypeCD = $scope.lawfirmDetailCompanySource.at(0).CompanyTypeCode;
        }

        $scope.countryOfficeCtrl = this.element.find(".country").find("select").data("kendoComboBox");
        var countryVal = this.dataSource.at(0).CountryCode;
        $scope.countryOfficeCtrl.select(function (dataItem) {
            return dataItem.CountryID === countryVal;
        });

        $scope.countryOfficeCtrl.bind('change', $scope.CountryOfficeComboBoxOnChange);
        $scope.countryOfficeCtrl.bind('select', $scope.CountryOfficeComboBoxOnSelect);

        $scope.officeStateValue = this.dataSource.at(0).StateCode;
        $scope.officeSetState = true;
        $scope.stateOfficeCtrl.bind('dataBound', function () {
            if ($scope.showGrid || !$scope.officeSetState) {
                if (this.dataSource.total() === 0) {
                    this.dataSource.insert(0, {
                        State: $scope.Labels.ValidationNoValidStates, StateId: "0"
                    });
                    this.select(0);
                }
                else {
                    this.input.attr("placeholder", $scope.Labels.ValidationSelectionReq);
                    this.value(null);
                }
            }
            if ($scope.officeSetState && $scope.officeStateValue !== "") {
                $scope.officeSetState = false;
                this.select(function (dataItem) {
                    return dataItem.StateCd === $scope.officeStateValue;
                });
                $scope.OfficeDetailDataSource.at(0).StateCode = this.dataSource.at($scope.stateOfficeCtrl.selectedIndex).StateCd;
                $scope.OfficeDetailDataSource.at(0).StateId = this.dataSource.at($scope.stateOfficeCtrl.selectedIndex).StateId;
            }

            $scope.EnableVerAddressBtn();
        });
        $scope.stateOfficeCtrl.bind('select', $scope.StateOfficeComboBoxOnSelect);
        $scope.stateOfficeCtrl.bind('change', function () {
            $scope.EnableVerAddressBtn('LAWFIRM_OFFICE');
        })
        $scope.CountryOfficeComboBoxOnChange();

        if ($scope.showGrid) {
            $scope.primaryContactCtrl = this.element.find(".PrimaryContacts").find("select").data("kendoComboBox");
            $scope.billingContactCtrl = this.element.find(".BillingContacts").find("select").data("kendoComboBox");
            $scope.additionalContactCtrl = this.element.find(".AdditionalContacts").find("select").data("kendoComboBox");
            var companyId = this.dataSource.at(0).CompanyID;

            var sourceContacts = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: getPrimaryBillingAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            sCompanyID: companyId
                        }
                    }
                }
            });

            var contactDataSourceChanging = false;
            sourceContacts.bind('change', function () {
                if (!contactDataSourceChanging) {
                    contactDataSourceChanging = true;
                    this.insert(0, { EmpID: 0, EmpName: "" });
                    contactDataSourceChanging = false;
                }
            });

            $scope.primaryContactCtrl.setDataSource(sourceContacts);
            $scope.billingContactCtrl.setDataSource(sourceContacts);
            $scope.additionalContactCtrl.setDataSource(sourceContacts);

            var primaryContactIdVal = this.dataSource.at(0).PrimaryContactId;
            var billingContactIdVal = this.dataSource.at(0).BillingContactId;
            var additionalContactIdVal = this.dataSource.at(0).AdditionalContactId;

            $scope.primaryContactCtrl.bind('dataBound', function () {
                $scope.primaryContactCtrl.select(function (dataItem) {
                    return dataItem.EmpID === primaryContactIdVal;
                });
            });
            $scope.billingContactCtrl.bind('dataBound', function () {
                $scope.billingContactCtrl.select(function (dataItem) {
                    return dataItem.EmpID === billingContactIdVal;
                });
            });
            $scope.additionalContactCtrl.bind('dataBound', function () {
                $scope.additionalContactCtrl.select(function (dataItem) {
                    return dataItem.EmpID === additionalContactIdVal;
                });
            });

            $scope.primaryContactCtrl.bind('change', function (e) {
                var selectedVal = this.value();
                if (typeof selectedVal !== 'undefined' && selectedVal !== '' && $scope.OfficeDetailDataSource.at(0).PrimaryContactId !== selectedVal) {
                    $scope.OfficeDetailDataSource.at(0).PrimaryContactId = selectedVal;
                    $scope.OfficeDetailDataSource.at(0).PrimaryContact = this.text();
                    $scope.OfficeDetailDataSource.at(0).dirty = true;
                }
            });

            $scope.billingContactCtrl.bind('change', function (e) {
                var selectedVal = this.value();
                if (typeof selectedVal !== 'undefined' && selectedVal !== '' && $scope.OfficeDetailDataSource.at(0).BillingContactId !== selectedVal) {
                    $scope.OfficeDetailDataSource.at(0).BillingContactId = selectedVal;
                    $scope.OfficeDetailDataSource.at(0).BillingContact = this.text();
                    $scope.OfficeDetailDataSource.at(0).dirty = true;
                }
            });

            $scope.additionalContactCtrl.bind('change', function (e) {
                var selectedVal = this.value();
                if (typeof selectedVal !== 'undefined' && selectedVal !== '' && $scope.OfficeDetailDataSource.at(0).AdditionalContactId !== selectedVal) {
                    $scope.OfficeDetailDataSource.at(0).AdditionalContactId = selectedVal;
                    $scope.OfficeDetailDataSource.at(0).AdditionalContact = this.text();
                    $scope.OfficeDetailDataSource.at(0).dirty = true;
                }
            });
        } else {
            $scope.OfficeLawFirmCtrl = this.element.find("#officeLawFirmComboBox").kendoAutoComplete({
                placeholder: 'Type to select firms...',
                dataTextField: 'LawFirm',
                minLength: 1,
                highlightFirst: true,
                dataSource: $scope.addLawFirmDataSource,
                animation: false,
                change: function (e) {
                    var dataItem = this.dataItem()

                    if (!dataItem) {
                        $scope.OfficeLawFirmCtrl.value("");
                        $("#officeAddr1").val("").change();
                        $("#officeAddr2").val("").change();
                        $("#officeAddr3").val("").change();
                        $("#officeCity").val("").change();
                        $("#officePostalCode").val("").change();
                        $scope.countryOfficeCtrl.value("");
                    }
                },
                dataBound: function (e) {
                    $scope.LawFirmComboBoxDataBound('officeLawFirmComboBox');
                },
                filtering: function (e) {
                    var filter = e.filter;

                    if (!filter.value) {
                        e.preventDefault();
                        this.close();
                    }
                }
            }).data("kendoAutoComplete");

            $scope.OfficeLawFirmCtrl.bind("dataBound", $scope.lawFirmCtrlDataBound);

            var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
            (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();
        }
    }

    $scope.PayTypeComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).PayType = e.item.text();
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.CountryComboBoxOnChange = function (e) {
        if (typeof $scope.countryCtrl.selectedIndex === 'undefined' || $scope.countryCtrl.selectedIndex === -1) {
            $scope.stateCtrl.setDataSource([]);
            $scope.stateCtrl.dataSource.insert(0, {
                State: $scope.Labels.PlaceholderMustSelectCountry, StateId: "0"
            });
            $scope.stateCtrl.select(0);
        }
        else {
            if ($scope.lawfirmDetailCompanyDataSource.at(0).CountryCode !== $scope.countryCtrl.value()) {
                $scope.lawfirmDetailCompanyDataSource.at(0).CountryCode = $scope.countryCtrl.value();
                $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
            }

            $scope.EnableVerAddressBtn('LAWFIRM');

            var dataSource = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: getStateDataAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            sCountryCode: $scope.countryCtrl.value()
                        }
                    }
                }
            });
            $scope.stateCtrl.setDataSource(dataSource);
        }
    }

    $scope.CountryComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).StateCode = "";
        $scope.lawfirmDetailCompanyDataSource.at(0).StateId = "";
    }

    $scope.StateComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).StateCode = this.dataItem(e.item.index()).StateCd;
        $scope.lawfirmDetailCompanyDataSource.at(0).StateId = this.dataItem(e.item.index()).StateId;
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.CultureComboBoxOnSelect = function (e) {
        if ($scope.lawfirmDetailCompanyDataSource != undefined) {
            $scope.lawfirmDetailCompanyDataSource.at(0).Culture = this.dataItem(e.item.index()).Culture;
            $scope.lawfirmDetailCompanyDataSource.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
        }
    }

    $scope.MHRatingCtrlComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).MHRating = e.item.text();
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.LawfirmTypeCtrlComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).LawfirmTypeId = this.dataItem(e.item.index()).Id;
        $scope.lawfirmDetailCompanyDataSource.at(0).LawfirmTypeDesc = this.dataItem(e.item.index()).Desc;
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.sourceCountry = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Country
    });

    $scope.sourcePayType = new kendo.data.DataSource({
        data: localStorageService.get("commondata").PayType
    });

    $scope.sourceMHRating = new kendo.data.DataSource({
        data: localStorageService.get("commondata").MHRating
    });

    $scope.CountryOfficeComboBoxOnChange = function (e) {
        if (typeof $scope.countryOfficeCtrl.selectedIndex === 'undefined' || $scope.countryOfficeCtrl.selectedIndex === -1) {
            $scope.stateOfficeCtrl.setDataSource([]);
            $scope.stateOfficeCtrl.dataSource.insert(0, {
                State: $scope.Labels.PlaceholderMustSelectCountry, StateId: "0"
            });
            $scope.stateOfficeCtrl.select(0);
        }
        else {
            if ($scope.OfficeDetailDataSource.at(0).CountryCode !== $scope.countryOfficeCtrl.value()) {
                $scope.OfficeDetailDataSource.at(0).CountryCode = $scope.countryOfficeCtrl.value();
                $scope.OfficeDetailDataSource.at(0).dirty = true;
            }
            $scope.EnableVerAddressBtn('LAWFIRM_OFFICE');
            var dataSource = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: getStateDataAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            sCountryCode: $scope.countryOfficeCtrl.value()
                        }
                    }
                }
            });
            $scope.stateOfficeCtrl.setDataSource(dataSource);
        }
    }

    $scope.CountryOfficeComboBoxOnSelect = function (e) {
        $scope.OfficeDetailDataSource.at(0).StateCode = "";
        $scope.OfficeDetailDataSource.at(0).StateId = "";
    }

    $scope.StateOfficeComboBoxOnSelect = function (e) {
        $scope.OfficeDetailDataSource.at(0).StateCode = this.dataItem(e.item.index()).StateCd;
        $scope.OfficeDetailDataSource.at(0).StateId = this.dataItem(e.item.index()).StateId;
        $scope.OfficeDetailDataSource.at(0).dirty = true;
    }

    $scope.GetSortOrder = function () {
        var sort = $scope.theGrid.dataSource.sort();
        var orderBy = "";
        var direction = "";
        if (typeof sort !== 'undefined' && sort.length > 0) {
            orderBy = sort[0].field;
            var direction = sort[0].dir.toUpperCase();
        }

        switch (orderBy) {
            case "CompanyName":
                return "lawfirm_name " + direction;
                break;
            case "OfficeName":
                return "firmoffice_name " + direction;
                break;
            case "Division":
                return "company_name " + direction;
                break;
            case "DivisionOfficeName":
                return "office_name " + direction;
                break;
            case "LOBCode":
                return "lobCd " + direction;
                break;
            case "MatterId":
                return "matter_id " + direction;
                break;
            case "TKName":
                return "tk_name " + direction;
                break;
            case "EmployeeCD":
                return "tk_initials " + direction;
                break;
            case "HourlyRate":
                return "hourly_rate " + direction;
                break;
            case "EffectiveDate":
                return "eff_date " + direction;
                break;
            case "TKCategoryCode":
                return "tkCat_Cd " + direction;
                break;
            default:
                return "DEFAULT ASC";
                break;
        }
    }

    CloseDeclineComment = function (event) {
        $scope.theGrid.collapseRow($(event.currentTarget).closest("td").closest("tr").prev());
    }

    $(window).resize(function (event) {

    });

    $scope.changetk = function (dataItem, checkboxModel) {
        if (localStorageService.get("userProfileData").CompanyTypeCode === "L") { return false; }
        var row = $("#theGrid").data("kendoGrid").tbody.find("tr[data-uid='" + dataItem.uid + "']");

        if (dataItem.ApprovalInd === 'N') {
            if (row.hasClass("k-state-selected")) {
                $('#chk' + dataItem.TKRateId).prop('checked', false);
                row.removeClass('k-state-selected');
                $scope.CountSelection--;
            } else {
                $('#chk' + dataItem.TKRateId).prop('checked', true);
                row.addClass('k-state-selected');
                $scope.CountSelection++;
            }
        }
        else {
            $('#chk' + dataItem.TKRateId).prop('checked', false);
        }
    }

    angular.element(document).ready(function () {

    });

    $scope.adjustGridWidth = function () {
        var grid = $("#theGrid").data("kendoGrid");

        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
    };
    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        $scope.adjustGridWidth();
    }

    $scope.toggleFilter = function () {
        $("#wrapper").toggleClass("toggled");
        $scope.adjustGridWidth();
    }

    $scope.SelectDeselectAllUnapproved = function () {
        if (localStorageService.get("userProfileData").CompanyTypeCode === "L") { return false; }
        if ($scope.SelectAllStatus === "NONE") {
            $scope.SelectAllStatus = "SELECTALL";
        }
        else if ($scope.SelectAllStatus === "SELECTALL") {
            $scope.SelectAllStatus = "NONE";
        }

        var grid = $("#theGrid").data("kendoGrid");
        var allRows = grid.items();
        $.each(allRows, function (index, value) {
            var row = $("#theGrid").data("kendoGrid").tbody.find("tr[data-uid='" + grid.dataItem(value).uid + "']");
            $scope.changetk(grid.dataItem(value), true);
        });
    }

}]);
