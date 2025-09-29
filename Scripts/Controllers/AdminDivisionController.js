/// <reference path="../Common/LssConfig.js" />
lssMvcApp.controllerProvider.register("DivisionCtrl", ['$scope', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $compile, commonLssService, lssAPIFactory) {
    updateTokens();
    commonLssService.setTitle("Division");

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.melissaAddressCount = 0;
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmDivision) != 'undefined')
            confirmLeavePage(event, $scope.frmDivision.$dirty, commonLssService.getTarget())
    });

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
        if (formType === 'DIVISION') {
            controlObj.Address1 = $('#divAddr1');
            controlObj.Address2 = $('#divAddr2');
            controlObj.Address3 = $('#Addr3');
            controlObj.City = $('#divCity');
            controlObj.State = $('#stateCtrl').data('kendoComboBox');
            controlObj.PostalCode = $('#PostalCode');
            controlObj.Country = $('#country').data('kendoComboBox');
            controlObj.pageName = 'DIVISION';
            controlObj.Address1Class = ".input-divAddr1";
        }
        else if (formType === 'DIVISION_OFFICE') {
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
        controlObj.addressDialog = addressDialog;
        controlObj.AddressVerifiedByMelissa = $("#hdnAddressVerifiedByMelissa");
        controlObj.MelissaOriginalAddress = $("#hdnMelissaOriginalAddress");
        controlObj.pageId = $("#ADDIV");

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
    //End -- Melissa address auto complete added by Manika on 5 Feb 2019
    $scope.EnableVerAddressBtn = function (formType) {
        var editedAddress = "";
        if (formType === 'DIVISION') {
            editedAddress = $("#divAddr1").val() + $("#divAddr2").val() + $("#Addr3").val() + $("#divCity").val() + $('#stateCtrl').data('kendoComboBox').value() + $('#country').data('kendoComboBox').text() + $("#PostalCode").val();
        }
        else if (formType === 'DIVISION_OFFICE') {
            editedAddress = $("#officeAddr1").val() + $("#officeAddr2").val() + $("#officeAddr3").val() + $("#officeCity").val() + $('#officeState').data('kendoComboBox').value() + $('#officeCountry').data('kendoComboBox').text() + $("#officePostalCode").val();
        }
        if (editedAddress.replace(/\s/g, '') == $("#hdnMelissaOriginalAddress").val()) {
            $("#hdnAddressVerifiedByMelissa").val('Y');
        }
        else {
            $("#hdnAddressVerifiedByMelissa").val('N');
        }
    };

    $scope.RequiredFields = GetScreenRequiredFieldsLabels("AdminDivision");
    
    $scope.currentCompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.currentUserGroupCode = localStorageService.get("userProfileData").UserGroupCode;
    $scope.screenConfig = localStorageService.get("screenConfigInfo").ScreenInfo[DivisionMaintenanceConfig];
    $scope.isArchDivAdmin = $scope.currentUserGroupCode.toUpperCase() == 'DIVISION ADMIN';
    $scope.ISLoginDetails = false;
    if (!$scope.isArchDivAdmin) {
        
        $scope.showOffice = true;
        $scope.showEmployee = true;
        $scope.showDivision = $scope.screenConfig.ConfigDetails[2].Visible;
        $scope.searchDivPlaceholder = 'All Divisions';
    }
    else {
        $scope.showOffice = true;
        $scope.showEmployee = true;
        $scope.showDivision = true;
        $scope.searchDivPlaceholder = localStorageService.get("userProfileData").CompanyName;
    }
    $scope.disableLawfirm = ($scope.currentCompanyTypeCode === 'L');
    $scope.ignoreDirty = false;
    $scope.openedListViewId = '';
    $scope.listViewCallback = '';
    $scope.disableEmployeeStatus = false;
    $scope.showGrid = false;
    $scope.showMessage = true;
    $scope.showNewLawFirm = false;
    $scope.showNewOffice = false;
    $scope.showNewEmployee = false;
    $scope.showNewRate = false;
    $scope.isExpandedRow = false;
    $scope.isNewSearch = false;
    $scope.isOfficeDetailInformation = true;
    $scope.expandedRow = null;
    $scope.preventSearchFromShowing = false;

    $scope.currentDivision = null;
    var gridsortColumn;
    $scope.timekeeperInitialsSize = 20;

    lssAPIFactory.lssAPIConnect('GET', commonGetTKInitialsLenghtAPI,
        { iEnvId: localStorageService.get("userProfileData").EnvId })
        .success(function (result) {
            $scope.timekeeperInitialsSize = result;
        });
    $scope.checkboxModel = {
        AddAnotherLawFirm: false,
        AddLawFirmOffice: true,
        AddAnotherOffice: true,
        AddLawFirmOfficeEmployees: true,
        AddAnotherEmployee: false,
        AddTkRates: true
    };
    $scope.editTemplatesTitles = {
        LawFirmTemplate: 'Add Division Information',
        OfficeTemplate: 'Add Office Information',
        EmployeeTemplate: 'Add Employee Information'
    };
    $scope.currentOfficeID = null;
    $scope.currentEmployeeID = null;
    $scope.TKApprovalIndicator = 'Y';
    $scope.showBOFields = false;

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
    $scope.IsProgressive = 'N';
    $scope.IsStillwater = 'N';
    if ($scope.ParentCompanyName == 'Progressive') {
        $scope.IsProgressive = 'Y';
    }
    if ($scope.ParentCompanyName == 'Stillwater') {
        $scope.IsStillwater = 'Y';
    }

    $scope.ISLoginDetails = false;
    if (($scope.ParentCompanyName.toUpperCase().indexOf("MCIC") >= 0) && (($scope.currentCompanyTypeCode != 'D') || ($scope.currentUserGroupCode != 'ADMINISTRATOR'))) {
        $scope.ISLoginDetails = true;
    }
    //Start : Get BO Fields Indicator from database
    $scope.getBOFieldsDisplayInd = function () {
        $.ajax({
            url: getMaintenanceProcessOptsAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                userGrpId: localStorageService.get("userProfileData").UserGroupId,
                sPageLoc: "../admin/AdministrationStart_data.aspx"
            },
            dataType: "json",
            success: function (result) {
                var i = 0;
                result = JSON.parse(angular.toJson(result.Table));
                for (i = 0; i < result.length; i++) {
                    if (result[i].function_key.toUpperCase() == "BO_ADM") {
                        $scope.showBOFields = true;
                        break;
                    }
                }
            },
            error: function (result) {
            }
        });
    };

    $scope.getBOFieldsDisplayInd();
    //End : Get BO Fields Indicator from database

    $scope.onTabSelect = function (e) {
        $scope.newTabSelectedIndex = $(e.item).index();
        var index = $scope.tabStripLaw.select().index();
        var listView;
        
        switch (index) {
            case 0:
                listView = $scope.listViewDivision;
                break;
            case 1:
                listView = $scope.listViewOffice;
                break;
            case 2:
                listView = $scope.listViewEmployee;
                break;
        }

        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            e.preventDefault();
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $scope.tabStripLaw.select($scope.newTabSelectedIndex);
                            $scope.ignoreDirty = true;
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
            $scope.listViewDivision.cancel();
            $scope.listViewOffice.cancel();
            $scope.listViewEmployee.cancel();
            $scope.ignoreDirty = false;
        }
    };
    $scope.DivisionGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('Search Divison Grid Export', 'theGrid'));
    $scope.DivisionGridOptions.scrollable = false;
    $scope.DivisionGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: lawfirmListAPI
            },
            parameterMap: function (data, type) {
                if (typeof $scope.theGrid !== 'undefined') {
                    var sort = $scope.theGrid.dataSource.sort();

                    $scope.gridData = $scope.takeGridData();
                    $scope.gridData.FilterData = $scope.GetGridFilterData($scope.theGrid.dataSource.filter());
                    var sortingOrderArr = [];
                    if (typeof sort !== 'undefined' && sort.length != 0) {
                        sortingOrderArr = [{ Sequence: 1, SortOrder: sort[0].dir, InvoiceKey: $scope.GridSortData.filter(obj => obj.key == sort[0].field)[0].Value }];
                    }
                    $scope.gridData.SortOrder = sortingOrderArr;


                    if (type === "read") {
                        if ($scope.isNewSearch) {
                            data.skip = 0;
                            data.page = 1;
                            $scope.isNewSearch = false;
                            $scope.theGrid.dataSource.filter([]);
                            $scope.gridData.gridFilterString = '';
                        }
                        $scope.gridData.FirstRow = (data.page - 1) * data.pageSize + 1;
                        $scope.gridData.LastRow = (data.page - 1) * data.pageSize + data.pageSize;
                        return $scope.gridData;
                    }
                }
            }
        },
        pageSize: $scope.DivisionGridOptions.pageable.pageSize,
        serverPaging: true,
        serverFiltering: true,
        schema: {
            data: "LawfirmInfoList",
            total: "TotalRows"
        }
    });

    $scope.DivisionGridOptions.autoBind = false;

    $scope.DivisionGridOptions.dataBound = function (e) {
        var something = $scope.DivisionGridOptions.dataSource;
        commonLssService.CheckGrid('Search Divison Grid Export', 'theGrid');
    };

    $scope.DivisionGridOptions.detailCollapse = function (e) {
        $scope.isExpandedRow = false;
        if ($scope.collapsedLawfirmListView) {
            $scope.collapsedLawfirmListView.cancel();
        }
        $scope.listViewDivision.cancel();
        if ($scope.collapsedOfficeListView) {
            $scope.collapsedOfficeListView.cancel();
        }
        $scope.listViewOffice.cancel();
        if ($scope.collapsedEmployeeListView) {
            $scope.collapsedEmployeeListView.cancel();
        }
        $scope.listViewEmployee.cancel();
        if ($scope.collapsedLOBListView) {
            $scope.collapsedLOBListView.cancel();
        }
    };

    $scope.DivisionGridOptions.detailExpand = function (e) {
        if ($scope.expandedRow != null && $scope.expandedRow[0] != e.masterRow[0]) {
            $scope.theGrid.collapseRow($scope.expandedRow);
        }
        $scope.isExpandedRow = true;
        $scope.expandedRow = e.masterRow;
        $scope.companyIDcurrentRow = e.sender.dataItem($scope.expandedRow).LawFirmID;
        $scope.companyNamecurrentRow = e.sender.dataItem($scope.expandedRow).LawFirm;
        $scope.OfficeIdCurrentRow = e.sender.dataItem($scope.expandedRow).OfficeID;
        $scope.UserIdCurrentRow = e.sender.dataItem($scope.expandedRow).UserID;
        $scope.EmpIdCurrentRow = e.sender.dataItem($scope.expandedRow).EmployeeID;
        $scope.OfficeNameCurrentRow = e.sender.dataItem($scope.expandedRow).OfficeName;

    };
    $scope.DivisionGridOptions.scrollable = true;
    $scope.DivisionGridOptions.detailInit = function (e) {

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            sCompanyTypeCode: "D",
            sLawFirm: e.data.LawFirmID,
            sApprovalInd: null,
            sMatterId: null,
            sLobCd: null,
            sTKCategoryCd: null,
            iEmployeeId: localStorageService.get("userProfileData").EmployeeId,
            sDivision: null,
            sOffice: e.data.OfficeID,
            sFirstName: null,
            sLastName: null,
            sEmployeeNumber: e.data.EmployeeID,
            sEmployeeCode: e.data.EmployeeCD,
            sUserId: null,
            iFirstRow: 0,
            iLastRow: 100,
            sSortOrder: "DEFAULT ASC"
        };

        $scope.UpdateLawFirmCompanyDetails = function (inputData) {
            $.ajax({
                url: updateLawFirmAPI,
                data: inputData,
                dataType: "json",
                success: function (result) {
                    if (result === "False") {
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg4);
                        $scope.listViewDivision.edit($scope.listViewDivision.element.children().first());
                        $scope.lawfirmDetailCompanySource.at(0).dirty = true;
                    } else {
                        showLssNotification('', 'Data saved successfully', 'success');
                        localStorageService.add("cDirty", 'false');
                        $scope.theGrid.dataSource.read();
                    }
                },
            });
        }

        $scope.lawfirmDetailCompanySource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: lawfirmDetailsAPI,
                    data: inputData
                },
                update: function (e) { },
                destroy: {
                    url: deleteLawFirmAPI
                },
                parameterMap: function (options, operation) {
                    if (operation === "read") {
                        return options;
                    } else if (operation === "update") {
                        if ($scope.lawfirmDetailCompanyDataSource.at(0).LocaleId != undefined) {
                            options.models[0].Locale_id = $scope.lawfirmDetailCompanyDataSource.at(0).LocaleId;
                        }
                        else {
                            options.models[0].Locale_id = options.models[0].LawLocaleId;
                        }
                        options.models[0].LawLocaleId = options.models[0].Locale_id;

                        if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                            options.models[0].AddressVerifiedByMelissa = true;
                        }
                        else {
                            options.models[0].AddressVerifiedByMelissa = false;
                        }
                        options.models[0].Addr1 = $("#divAddr1").val();
                        options.models[0].Addr2 = $("#divAddr2").val();
                        options.models[0].Addr3 = $("#Addr3").val();


                        if (typeof options.models[0] !== 'undefined' && options.models[0].PayType == '') {
                            options.models[0].PayType = ' ';
                        }
                        if ($scope.statusInitialValueOnLawFirmEdit != options.models[0].Status && $scope.statusInitialValueOnLawFirmEdit != false) {
                            if ($scope.statusInitialValueOnLawFirmEdit == "A") {
                                var from = 'Active';
                                var to = 'Inactive';
                                msg1 = "You are going to set this division as Inactive. Doing so will set all the corresponding offices and employees as Inactive. <br /> Are you sure you want to continue?";
                            }
                            else {
                                var from = 'Inactive';
                                var to = 'Active';
                                msg1 = "The status code is changing from " + from + " to " + to + ". Do you wish to continue?";
                            }
                            bootbox.dialog({
                                message: msg1,
                                title: $scope.Labels.LSS,
                                buttons: {
                                    Yes: {
                                        label: $scope.Labels.Yes,
                                        callback: function () {
                                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                                            $scope.UpdateLawFirmCompanyDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, Lawfirm: JSON.stringify(options.models[0]) });

                                        }
                                    },
                                    No: {
                                        label: $scope.Labels.No,
                                        callback: function () {
                                            $scope.listViewDivision.dataSource.read();
                                        }
                                    }
                                }
                            });
                        }
                        else {
                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                            $scope.UpdateLawFirmCompanyDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, Lawfirm: JSON.stringify(options.models[0]) });
                        }
                    } else if (operation === "destroy") {
                        return { sEnvID: localStorageService.get("userProfileData").EnvId, sCompanyID: e.data.LawFirmID, sEmpID: e.data.EmployeeID };
                    }
                }
            },
            requestEnd: function (e) {
                if (e.type === "destroy") {
                    if (e.response !== "") {

                        showLssMessage("", e.response);
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    } else {
                        $scope.theGrid.dataSource.read();

                        showLssNotification('', 'Data deleted successfully', 'success');
                    }
                    $scope.theGrid.refresh();
                }
            },
            batch: true,
            schema: {
                data: "CompanyData",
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
                                    if (input.is("[name='stateCtrl']") && input[0].value === "" && input[0].textContent !== "No Valid States") {
                                        input.attr("data-statevalidation-msg", "Selection required");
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
                        Email: { validation: { email: true, required: true } },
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
                        Guidelinces: { type: "string" },
                        TaxID: { type: "string" },
                        CurrencyCode: { type: "string" },
                        EmailImageLoc: { type: "string" },
                        CaseMangmnt: { type: "string" },
                        LawLocaleId: { type: "string" },
                        AddressVerifiedByMelissa: { type: "string" }
                    }
                }
            }
        });

        $scope.UpdateLawFirmOfficeDetails = function (inputData) {
            $.ajax({
                url: updateLawFirmOfficeAPI,
                data: inputData,
                dataType: "json",
                success: function (result) {
                    if (result === "False") {
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.OfficeNameAlreadyExistsMsg);
                        $scope.listViewOffice.edit($scope.listViewOffice.element.children().first());
                        $scope.lawfirmDetailOfficeSource.at(0).dirty = true;
                    } else {
                        $scope.theGrid.dataSource.read();
                        showLssNotification('', 'Data saved successfully', 'success');
                        localStorageService.add("cDirty", 'false');
                    }
                },


            });
        }

        $scope.lawfirmDetailOfficeSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: lawfirmDetailsAPI,
                    data: inputData
                },
                destroy: {
                    url: deleteLawFirmOfficeAPI
                },
                update: function (e) { },
                parameterMap: function (options, operation) {
                    if (operation === "read") {
                        return options;
                    } else if (operation === "update") {

                        if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                            options.models[0].AddressVerifiedByMelissa = true;
                        }
                        else {
                            options.models[0].AddressVerifiedByMelissa = false;
                        }
                        options.models[0].Addr1 = $("#officeAddr1").val();
                        options.models[0].Addr2 = $("#officeAddr2").val();
                        options.models[0].Addr3 = $("#officeAddr3").val();

                        if ($scope.statusInitialValueOnLawFirmEdit != options.models[0].Status && $scope.statusInitialValueOnLawFirmEdit != false) {
                            if ($scope.statusInitialValueOnLawFirmEdit == "A") {
                                var from = 'Active';
                                var to = 'Inactive';
                                msg1 = "You are going to set this Office as Inactive. Doing so will set all the corresponding employees as Inactive. <br /> Are you sure you want to continue?";
                            }
                            else {
                                var from = 'Inactive';
                                var to = 'Active';
                                msg1 = "The status code is changing from " + from + " to " + to + ". Do you wish to continue?";
                            }
                            bootbox.dialog({
                                message: msg1,
                                title: $scope.Labels.LSS,
                                buttons: {
                                    Yes: {
                                        label: $scope.Labels.Yes,
                                        callback: function () {
                                            if (options.models[0].StateId == null) {
                                                options.models[0].StateId = $scope.stateOfficeCtrl.dataItem($scope.stateOfficeCtrl.selectedIndex).StateId;
                                            }
                                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                                            $scope.UpdateLawFirmOfficeDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmOffice: JSON.stringify(options.models[0]) });

                                        }
                                    },
                                    No: {
                                        label: $scope.Labels.No,
                                        callback: function () {
                                            $scope.listViewOffice.dataSource.read();
                                        }
                                    }
                                }
                            });
                        }
                        else {
                            if (options.models[0].StateId == null) {
                                options.models[0].StateId = $scope.stateOfficeCtrl.dataItem($scope.stateOfficeCtrl.selectedIndex).StateId;
                            }
                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                            $scope.UpdateLawFirmOfficeDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmOffice: JSON.stringify(options.models[0]) });
                        }

                    } else if (operation === "destroy") {
                        return { sEnvID: localStorageService.get("userProfileData").EnvId, sOfficeID: e.data.OfficeID, sEmpID: e.data.EmployeeID };
                    }
                }
            },
            requestEnd: function (e) {
                if (e.type === "destroy") {
                    if (e.response !== "") {
                        showLssMessage("", e.response);
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    } else {
                        $scope.theGrid.dataSource.read();

                        showLssNotification('', 'Data deleted successfully', 'success');
                    }
                    $scope.theGrid.refresh();
                } else if (e.type === "read") {
                    if (e.response.OfficeData[0] === null) {
                        $scope.isOfficeDetailInformation = false;
                        $(".office-details").append("<h3>No records available</h3>");
                        $scope.pLawfirm = e.response.CompanyData[0].Lawfirm;
                        $scope.pAddr1 = e.response.CompanyData[0].Addr1;
                        $scope.pAddr2 = e.response.CompanyData[0].Addr2;
                        $scope.pAddr3 = e.response.CompanyData[0].Addr3;
                        $scope.pCity = e.response.CompanyData[0].City;
                        $scope.pPostalCode = e.response.CompanyData[0].PostalCode;
                        $scope.pCountryCode = e.response.CompanyData[0].CountryCode;
                        $scope.pStateCode = e.response.CompanyData[0].StateCode;
                        $(".office-details").append($compile("<a class='k-button' href='' ng-click='addOffice(pLawfirm, pAddr1,pAddr2,pAddr3, pCity, pPostalCode, pCountryCode, pStateCode, $event)'>Add office to this company</a>")($scope));
                        $(".k-loading-mask").hide();
                    }
                    else {
                        $scope.isOfficeDetailInformation = true;
                    }
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
            },
            batch: true,
            schema: {
                data: "OfficeData",
                model: {
                    id: "OfficeID",
                    fields: {
                        Office: { type: "string" },
                        City: { type: "string" },
                        StateId: { type: "string" },
                        StateCode: {
                            type: "string"
                        },
                        Addr1: { type: "string" },
                        Addr2: { type: "string" },
                        Addr3: { type: "string" },
                        PostalCode: { type: "string" },
                        CountryCode: { type: "string" },
                        OfficeCode: { type: "string" },
                        StatusOffice: "Status",
                        Phone: {
                            type: "string"
                        },
                        Tollfree: {
                            type: "string"
                        },
                        Fax: {
                            type: "string"
                        },
                        PrimaryContact: { type: "string" },
                        PrimaryContactId: { type: "string" },
                        BillingContact: { type: "string" },
                        BillingContactId: { type: "string" },
                        Email: { validation: { email: true, required: true } },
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
                        RelatedOfficeName: { type: "string" },
                        TransitRoutingNo: { type: "string" }
                    }
                }
            }
        });

        $scope.UpdateLawFirmEmployeeDetails = function (inputData) {
            $.ajax({
                url: updateLawFirmEmployeeAPI,
                data: inputData,
                dataType: "json",
                success: function (result) {

                    if (result.indexOf("#") != -1) {
                        var errorMessage = "";
                        var Errors = new Array();
                        Errors = result.split('#');
                        errorMessage = "Attorney Information could not be transferred.<br/>";

                        for (i = 1; i < Errors.length; i++) {
                            errorMessage = errorMessage + "Error" + Errors[i];
                        }

                        bootbox.alert({ message: errorMessage, title: "Information" });
                        result = Errors[0];
                    }

                    if (result === "-3") {
                        $scope.ignoreDirtyFromEdit = true;
                        $scope.CurrentListView = $scope.listViewEmployee;
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.DuplicateUserIdMsg);
                        $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                        $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                        $scope.ignoreDirtyFromEdit = false;
                    }
                    else if (result === "-1") {
                        $scope.ignoreDirtyFromEdit = true;
                        $scope.CurrentListView = $scope.listViewEmployee;
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg10);
                        $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                        $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                        $scope.ignoreDirtyFromEdit = false;
                    }
                    else if (result === "-2") {
                        $scope.ignoreDirtyFromEdit = true;
                        $scope.CurrentListView = $scope.listViewEmployee;
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg8);
                        $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                        $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                        $scope.ignoreDirtyFromEdit = false;
                    }
                    else if (result === "-4") {
                        $scope.ignoreDirtyFromEdit = true;
                        $scope.CurrentListView = $scope.listViewEmployee;
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.LawfimrEmployeeCodeAlreadyExistsMsg);
                        $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                        $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                        $scope.ignoreDirtyFromEdit = false;
                    }
                    else {
                        $scope.lawfirmDetailOfficeSource.read();
                        $scope.theGrid.dataSource.read();
                        showLssNotification('', 'Data saved successfully', 'success');
                        localStorageService.add("cDirty", 'false');
                        if ($scope.checkboxModel.AddAnotherEmployee) {
                            $scope.ignoreDirty = true;
                            $scope.addEmployee();
                        }
                    }
                }
            });
        }

        $scope.lawfirmDetailEmployeeSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: lawfirmDetailsAPI,
                    data: inputData
                },
                update: function (e) { },
                destroy: {
                    url: deleteLawFirmEmployeeAPI
                },
                parameterMap: function (options, operation) {
                    if (operation === "read") {
                        return options;
                    } else if (operation === "update") {
                        var groupCombo = e.detailRow.find(".employee-details").find("#UserGroupCode").data("kendoComboBox");
                        options.models[0].UserGroupCode = groupCombo.dataItem(groupCombo.select()).UserGroupID;
                        options.models[0].LoginStatusCode = $scope.statusInitialValueOnLawFirmEditLogON;
                        options.models[0].UserID = $("#UserID").val();
                        options.models[0].LocaleId = options.models[0].LocaleId == "" ? "1" : options.models[0].LocaleId;
                        if ($scope.statusInitialValueOnLawFirmEdit != options.models[0].EmpStatus && $scope.statusInitialValueOnLawFirmEdit != false) {
                            if ($scope.statusInitialValueOnLawFirmEdit == "A") {
                                var from = 'Active';
                                var to = 'Inactive';
                            }
                            else {
                                var from = 'Inactive';
                                var to = 'Active';
                            }
                            bootbox.dialog({
                                message: "The employee status is changing from " + from + " to " + to + ". Do you wish to continue?",
                                title: $scope.Labels.LSS,
                                buttons: {
                                    Yes: {
                                        label: $scope.Labels.Yes,
                                        callback: function () {
                                            options.models[0].CompanyID = String(options.models[0].Division.DivisionID);
                                            if (typeof options.models[0].Office !== 'undefined') {
                                                options.models[0].OfficeID = options.models[0].Office.OfficeID;
                                            }
                                            $scope.currentOfficeID = options.models[0].OfficeID;
                                            $scope.currentEmployeeID = options.models[0].EmployeeID;
                                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                                            var logonStatusVal = localStorageService.get("logonStatusVal");
                                            if (logonStatusVal != null) {
                                                //options.models[0].EmpStatus = logonStatusVal;
                                                options.models[0].LoginStatusCode = logonStatusVal;
                                            }

                                            $scope.UpdateLawFirmEmployeeDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmEmployee: JSON.stringify(options.models[0]) });
                                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                                            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                                        }
                                    },
                                    No: {
                                        label: $scope.Labels.No,
                                        callback: function () {
                                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                                            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                                        }
                                    }
                                }
                            });
                        }
                        else {
                            options.models[0].CompanyID = String(options.models[0].Division.DivisionID);
                            options.models[0].OfficeID = $('#OfficeID').data("kendoComboBox").value();
                            $scope.currentOfficeID = $('#OfficeID').data("kendoComboBox").value();
                            $scope.currentEmployeeID = options.models[0].EmployeeID;
                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;

                            $scope.UpdateLawFirmEmployeeDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmEmployee: JSON.stringify(options.models[0]) });
                        }
                    } else if (operation === "destroy") {
                        return { sEnvID: localStorageService.get("userProfileData").EnvId, sEmpID: e.data.EmployeeID };
                    }
                }
            },
            requestEnd: function (e) {
                if (e.type === "destroy") {
                    if (e.response !== "") {
                        showLssMessage("", e.response);
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    } else {
                        $scope.theGrid.dataSource.read();

                        showLssNotification('', 'Data deleted successfully', 'success');
                    }
                    $scope.theGrid.refresh();
                } else if (e.type === "read") {
                    if (e.response.EmployeeData[0] === null) {
                        $(".employee-details").append("<h3>No records available</h3>");
                        $scope.pCompanyID = e.response.OfficeData[0].CompanyID;
                        $scope.pOffice = e.response.OfficeData[0].Office;
                        $(".employee-details").append($compile("<a class='k-button' href='' ng-click='addEmployee(pCompanyID, pOffice, $event)'>Add employee to this office</a>")($scope));
                        $(".k-loading-mask").hide();
                    }
                    else {
                        $scope.disableEmployeeStatus = (e.response.EmployeeData[0].EmpStatus === "I") && (e.response.OfficeData[0].Status === "I");
                    }
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
                else if (e.type === "read") {
                    $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                    $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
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
                        Phone: { type: "string" },
                        CellPhone: { type: "string" },
                        Fax: { type: "string" },
                        CatgCode: { type: "string" },
                        CatgCodeDesc: { type: "string" },
                        PrimaryContact: {
                            type: "string",
                            defaultValue: 'N'
                        },
                        Email: {
                            type: "string",
                            validation: {
                                emailvalidation: function (input) {
                                    if (input.is("[name='Email']") && input[0].value !== '') {
                                        var emailsArray = input[0].value.split(";");
                                        for (var i = 0; i < emailsArray.length; i++) {
                                            if (input.is("[name='Email']") && !commonLssService.isValidEmailAddress(emailsArray[i])) {
                                                return false;
                                            }
                                        }
                                    }
                                    return true;
                                }
                            }
                        },
                        Culture: { type: "string" },
                        BillingContact: {
                            type: "string",
                            defaultValue: 'N'
                        },
                        CompanyID: { type: "string" },
                        EmpCode: { type: "string" },
                        EmployeeID: { editable: false, nullable: true },
                        EmpManagerID: { type: "string" },
                        EmpManagerDesc: { type: "string" },
                        OfficeID: { type: "string" },
                        LoginStatusCode: { type: "string" },
                        UserIDBO: { type: "string" },
                        PasswordBO: { type: "string" },
                        ResetPWD: {
                            type: "string",
                            defaultValue: 'N'
                        },
                        LocaleId: { type: "number" }
                    }
                }
            }
        });

        $scope.selectedOfficeId = e.data.OfficeID;

        $scope.collapsedLawfirmListView = $scope.listViewDivision;
        $scope.collapsedOfficeListView = $scope.listViewOffice;
        $scope.collapsedEmployeeListView = $scope.listViewEmployee;
        $scope.listViewDivision = e.detailRow.find(".division-details").data("kendoListView");
        $scope.listViewOffice = e.detailRow.find(".office-details").data("kendoListView");
        $scope.listViewEmployee = e.detailRow.find(".employee-details").data("kendoListView");

        //Attach the datasource to the detail lawfirm listview
        $scope.listViewDivision.setDataSource($scope.lawfirmDetailCompanySource);

        //Attach the datasource to the detail Office listview
        $scope.listViewOffice.setDataSource($scope.lawfirmDetailOfficeSource);

        //Attach the datasource to the detail Employee listview
        $scope.listViewEmployee.setDataSource($scope.lawfirmDetailEmployeeSource);

        $scope.listViewDivision.unbind("dataBound");
        $scope.listViewDivision.bind("dataBound", $scope.lawFirmListViewDataBound);

        //LawFirm - Bind to the 'Edit' event of the listview which is trigerred when the listView is opened for edit
        $scope.listViewDivision.unbind("edit");
        $scope.listViewDivision.bind("edit", $scope.lawFirmListViewOnEdit);

        $scope.listViewDivision.unbind("cancel");
        $scope.listViewDivision.bind("cancel", $scope.lawFirmListViewEditingClosing);

        $scope.listViewDivision.unbind("remove");
        $scope.listViewDivision.bind("remove", $scope.lawFirmListViewOnRemove);

        //Office - Bind to the 'Edit' event of the listview which is trigerred when the listView is opened for edit
        $scope.listViewOffice.unbind("edit");
        $scope.listViewOffice.bind("edit", $scope.officeListViewOnEdit);

        $scope.listViewOffice.unbind("cancel");
        $scope.listViewOffice.bind("cancel", $scope.lawFirmListViewEditingClosing);

        $scope.listViewOffice.unbind("remove");
        $scope.listViewOffice.bind("remove", $scope.officeListViewOnRemove);

        $scope.listViewEmployee.unbind("edit");
        $scope.listViewEmployee.bind("edit", $scope.employeeListViewOnEdit);

        $scope.listViewEmployee.unbind("cancel");
        $scope.listViewEmployee.bind("cancel", $scope.lawFirmListViewEditingClosing);

        $scope.listViewEmployee.unbind("remove");
        $scope.listViewEmployee.bind("remove", $scope.employeeListViewOnRemove);

        $scope.listViewEmployee.unbind("dataBound");
        $scope.listViewEmployee.bind("dataBound", $scope.employeeListViewDataBound);

        $scope.tabStripLaw = e.detailRow.find(".tab-details").data("kendoTabStrip");

        $scope.tabStripLaw.unbind("select");
        $scope.tabStripLaw.bind("select", $scope.onTabSelect);
    };

    $scope.DivisionGridOptions.columns = [{
        field: "LawFirm",
        template: "#= (CompanyStatus === 'I'?'<i class=\"fa fa-flag fa-2x\" style=\"font-size: 10px;\"></i> ' + LawFirm : LawFirm) #",
        title: $scope.Labels.DivMaintCmpnyNm
    }, {
        field: "OfficeName",
        template: "#= (OfficeStatus === 'I'?'<i class=\"fa fa-flag fa-2x\" style=\"font-size: 10px;\"></i> ' + OfficeName : OfficeName) #",
        title: $scope.Labels.DivMaintOffcNm
    }, {
        field: "EmployeeName",
        template: "#= (EmployeeStatus === 'I'?'<i class=\"fa fa-flag fa-2x\" style=\"font-size: 10px;\"></i> ' + EmployeeName : EmployeeName) #",
        title: $scope.Labels.DivMaintEmpNm,
    }, {
        field: "UserID",
        title: $scope.Labels.DivMaintUserId, minScreenWidth: mobileWidth,
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
    }, {
        field: "Email",
        title: $scope.Labels.DivMaintEmailAdd, minScreenWidth: mobileWidth
    }, {
        field: "TKInit",
        title: $scope.Labels.DivMaintEmpCd, minScreenWidth: mobileWidth
    }, {
        field: "UserGP",
        title: $scope.Labels.DivMaintUserGrp, minScreenWidth: mobileWidth
    },
    {
        field: "EmployeeStatus",
        title: $scope.Labels.empStatusComboBoxLbl,
        minScreenWidth: mobileWidth
    }
    ];

    $scope.GridSortData = [
        {
            key: "LawFirm", Value: "company_name"
        },
        {
            key: "OfficeName", Value: "office_name"
        },
        {
            key: "EmployeeName", Value: "employee_name"
        },
        {
            key: "UserID", Value: "user_name"
        },
        {
            key: "Email", Value: "Email_Address"
        },
        {
            key: "TKInit", Value: "TIMEKEEPER_CATEGORY_CD"
        },
        {
            key: "UserGP", Value: "group_cd"
        },
        {
            key: "EmployeeStatus", Value: "employee_status"
        }
    ];
    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];
        if (data) {

            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var field = $scope.GetGridFieldName(fValue['field']);
                    gridFilter.push({ field: $scope.GetGridFieldName(fValue['field']), operators: fValue['operator'], value: fValue['value'] });
                });
            }
            return gridFilter;
        }
        return null;
    }

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'LawFirm':
                return 'company_name';
            case 'OfficeName':
                return 'office_name';
            case 'EmployeeName':
                return "e.last_name + '~ ' + e.first_name +' ' + e.middle_initial";
            case 'UserID':
                return 'e.userid';
            case 'Email':
                return 'e.email_address';
            case 'TKInit':
                return 'e.employee_CD';
            case 'UserGP':
                return 'e.user_group_cd';
            case 'EmployeeStatus':
                return 'e.status_cd';
        }
    }

    $scope.primaryContactChange = function (e) {

        if (!$scope.showGrid) {
            $scope.employeeContact = $scope.employeeDetailCompanySourceNew.at(0).FirstName + " " + $scope.employeeDetailCompanySourceNew.at(0).MidInitial + " " + $scope.employeeDetailCompanySourceNew.at(0).LastName;
        }

        if (($scope.currentPrimaryContact.trim()) && ($scope.currentPrimaryContact.trim() != $scope.employeeContact)) {
            e.preventDefault();

            bootbox.dialog({
                message: "Change the Primary Contact from " + $scope.currentPrimaryContact + " to " + $scope.employeeContact + "?",
                title: "",
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function (e) {
                            if ($scope.showGrid) {
                                $scope.lawfirmDetailEmployeeSource.at(0).PrimaryContact = 'Y';
                                $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                            } else {
                                $scope.employeeDetailCompanySourceNew.at(0).PrimaryContact = 'Y';
                            }

                            $("#PrimaryContactYes").prop("checked", true);
                            $("#PrimaryContactNo").prop("checked", false);
                        }
                    },
                    No: {
                        label: "No"
                    }
                }
            });
        }
    }

    $scope.lawFirmListViewOnRemove = function (e) {
        e.preventDefault();

        var ctrl = this;
        var dataItem = ctrl.dataSource.at(0);

        bootbox.dialog({
            message: "Are you sure you want to delete " + dataItem.Lawfirm + "?",
            title: "",
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        $scope.PreviousSelectedDivision = $('#DivisionComboBox').data("kendoComboBox").value();
                        $scope.PreviousSelectedOffice = $('#OfficeComboBox').data("kendoComboBox").value();
                        if (typeof $scope.PreviousSelectedDivision === 'undefined' || $scope.PreviousSelectedDivision === '' || $scope.PreviousSelectedDivision === '0') {
                            $scope.PreviousSelectedDivision = null;
                        }
                        if (typeof $scope.PreviousSelectedOffice === 'undefined' || $scope.PreviousSelectedOffice === '' || $scope.PreviousSelectedOffice === '0' || $scope.PreviousSelectedOffice === "Must Select Division First") {
                            $scope.PreviousSelectedOffice = null;
                        }
                        ctrl.dataSource.remove(dataItem);
                        ctrl.dataSource.sync();
                        setTimeout(function () {
                            $('#DivisionComboBox').data("kendoComboBox").dataSource.read();
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No
                }
            }
        });
    }

    $scope.officeListViewOnRemove = function (e) {
        e.preventDefault();

        var ctrl = this;
        var dataItem = ctrl.dataSource.at(0);

        bootbox.dialog({
            message: "Are you sure you want to delete " + dataItem.Office + "?",
            title: "",
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        $scope.PreviousSelectedDivision = $('#DivisionComboBox').data("kendoComboBox").value();
                        $scope.PreviousSelectedOffice = $('#OfficeComboBox').data("kendoComboBox").value();
                        if (typeof $scope.PreviousSelectedDivision === 'undefined' || $scope.PreviousSelectedDivision === '' || $scope.PreviousSelectedDivision === '0') {
                            $scope.PreviousSelectedDivision = null;
                        }
                        if (typeof $scope.PreviousSelectedOffice === 'undefined' || $scope.PreviousSelectedOffice === '' || $scope.PreviousSelectedOffice === '0' || $scope.PreviousSelectedOffice === "Must Select Division First") {
                            $scope.PreviousSelectedOffice = null;
                        }
                        ctrl.dataSource.remove(dataItem);
                        ctrl.dataSource.sync();
                        setTimeout(function () {
                            $('#DivisionComboBox').data("kendoComboBox").dataSource.read();
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No
                }
            }
        });
    }

    $scope.employeeListViewOnRemove = function (e) {
        e.preventDefault();

        var ctrl = this;
        var dataItem = ctrl.dataSource.at(0);

        bootbox.dialog({
            message: "Are you sure you want to delete " + dataItem.LastName + ", " + dataItem.FirstName + "?",
            title: "",
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        ctrl.dataSource.remove(dataItem);
                        ctrl.dataSource.sync();
                        $scope.loadGrid();
                    }
                },
                No: {
                    label: $scope.Labels.No
                }
            }
        });
    }

    $scope.lawFirmListViewDataBound = function (e) {

    }

    $scope.employeeListViewDataBound = function (e) {

    }

    $scope.lawFirmListViewOnEdit = function (e) {
        $scope.showNewOffice = false;
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;

        this.element.find(".k-update-button").unbind('click');
        this.element.find(".k-update-button").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var validator = $(".division-details").kendoValidator().data("kendoValidator");
            if (validator === null || !$scope.showGrid) {
                validator = $("#addLawfirmListView").kendoValidator().data("kendoValidator");
                if (validator.validate()) {
                    localStorageService.add("cDirty", 'false');
                    $scope.lawfirmDetailCompanySourceNew.sync();
                }
            }
            else if (validator.validate()) {
                $scope.listViewDivision.dataSource.sync();
            }

        });

        $scope.closeFilter();
        $scope.listViewDivision = this;

        //Initialize a scope variable for the current lawfirm company details source
        $scope.lawfirmDetailCompanyDataSource = this.dataSource;

        if (this.element.find("#StatusA")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'A';
        else if (this.element.find("#StatusI")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'I';
        else
            $scope.statusInitialValueOnLawFirmEdit = false;

        //Set selected value in 'Country' comboBox with the value from datasource
        $scope.countryCtrl = this.element.find(".country").find("select").data("kendoComboBox");
        var countryVal = this.dataSource.at(0).CountryCode;
        $scope.countryCtrl.select(function (dataItem) {
            return dataItem.CountryID === countryVal;
        });

        $scope.countryCtrl.unbind('change');
        $scope.countryCtrl.unbind('select');
        $scope.countryCtrl.bind('change', $scope.CountryComboBoxOnChange);
        $scope.countryCtrl.bind('select', $scope.CountryComboBoxOnSelect);
        //countryCtrl.trigger("change");


        //Set state comboBox selected value from the grid
        $scope.stateCtrl = this.element.find(".state").find("select").data("kendoComboBox");
        var stateValue = this.dataSource.at(0).StateCode;
        var setState = true;
        $scope.stateCtrl.unbind('dataBound');
        $scope.stateCtrl.bind('dataBound', function () {
            if ($scope.showGrid || !setState) {
                if (typeof $scope.countryCtrl.selectedIndex !== 'undefined' && $scope.countryCtrl.selectedIndex !== -1 && $scope.countryCtrl.value() !== "") {
                    if (this.dataSource.total() === 0) {
                        this.dataSource.insert(0, {
                            State: "No Valid States", StateId: "0"
                        });
                        this.select(0);
                    }
                    else {
                        this.input.attr("placeholder", "Selection Required");
                        this.value(null);
                    }
                }
                else {
                    this.input.attr("placeholder", "Must Select Country First");
                    this.value(null);
                }
            }
            if (setState) {
                setState = false;
                this.select(function (dataItem) {
                    return dataItem.StateCd === stateValue;
                });
            }
        });

        $scope.stateCtrl.unbind('select');
        $scope.stateCtrl.bind('select', $scope.StateComboBoxOnSelect);
        $scope.stateCtrl.unbind('change');
        $scope.stateCtrl.bind('change', function (e) {
            if (typeof $scope.stateCtrl.selectedIndex === 'undefined' || $scope.stateCtrl.selectedIndex === -1 || $scope.stateCtrl.value() === "") {
                $scope.stateCtrl.selectedIndex = -1;
                $scope.stateCtrl.value("");
            }
            if ($scope.lawfirmDetailCompanyDataSource.at(0).StateCode !== $scope.stateCtrl.value()) {
                $scope.lawfirmDetailCompanyDataSource.at(0).StateId = $scope.stateCtrl.value();
                $scope.lawfirmDetailCompanyDataSource.at(0).StateCode = $scope.stateCtrl.dataItem($scope.stateCtrl.selectedIndex).StateCd;
                $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
            }
            $scope.EnableVerAddressBtn('DIVISION');

        });
        $scope.CountryComboBoxOnChange();

        //Set selected value in 'Culture' comboBox with the value from datasource
        $scope.divisionCultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        var cultureVal = (this.dataSource.at(0).Culture === "") ? 'en-US' : this.dataSource.at(0).Culture;
        $scope.divisionCultureCtrl.select(function (dataItem) {
            return dataItem.Culture === cultureVal;
        });

        $scope.divisionCultureCtrl.unbind('select');
        $scope.divisionCultureCtrl.bind('select', $scope.CultureComboBoxOnSelect);
        //Set selected value in 'lawfirmType' comboBox with the value from datasource
        var lawfirmTypeCtrl = this.element.find(".lawfirmType").find("select").data("kendoComboBox");
        var lawfirmTypeIdVal = this.dataSource.at(0).LawfirmTypeId;
        var lawfirmTypeDescVal = this.dataSource.at(0).LawfirmTypeDesc;
        lawfirmTypeCtrl.select(function (dataItem) {
            return (dataItem.Id === lawfirmTypeIdVal) || (dataItem.Desc === lawfirmTypeDescVal);
        });

        lawfirmTypeCtrl.unbind('select');
        lawfirmTypeCtrl.bind('select', $scope.LawfirmTypeCtrlComboBoxOnSelect);
        lawfirmTypeCtrl.unbind('change');
        lawfirmTypeCtrl.bind('change', function (e) {
            if (typeof lawfirmTypeCtrl.selectedIndex === 'undefined' || lawfirmTypeCtrl.selectedIndex === -1 || lawfirmTypeCtrl.value() === "") {
                lawfirmTypeCtrl.selectedIndex = -1;
                lawfirmTypeCtrl.value("");
            }
        });

        var sourceCurrencyCode = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getDivisionCurrencyCodesAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId
                    }
                }
            }
        });

        $scope.divisionCurrencyCodeCtrl = this.element.find(".currencyCode").find("select").data("kendoComboBox");
        $scope.divisionCurrencyCodeCtrl.setDataSource(sourceCurrencyCode);
        $scope.divisionCurrencyCodeValue = this.dataSource.at(0).CurrencyCode;
        $scope.divisionCurrencyCodeCtrl.unbind('dataBound');
        $scope.divisionCurrencyCodeCtrl.bind('dataBound', function () {
            $scope.divisionCurrencyCodeCtrl.select(function (dataItem) {
                return dataItem.CurrencyCode === $scope.divisionCurrencyCodeValue;
            });
        });
        $scope.divisionCurrencyCodeCtrl.unbind('change');
        $scope.divisionCurrencyCodeCtrl.bind('change', function (e) {
            if (typeof $scope.divisionCurrencyCodeCtrl.selectedIndex !== 'undefined' && $scope.divisionCurrencyCodeCtrl.selectedIndex !== -1 && $scope.divisionCurrencyCodeCtrl.value() !== "") {
                if ($scope.showNewLawFirm) {
                    $scope.lawfirmDetailCompanySourceNew.at(0).CurrencyCode = this.dataItem(e.sender.selectedIndex).CurrencyCode;
                    $scope.lawfirmDetailCompanySourceNew.at(0).dirty = true;
                } else {
                    $scope.lawfirmDetailCompanySource.at(0).CurrencyCode = this.dataItem(e.sender.selectedIndex).CurrencyCode;
                    $scope.lawfirmDetailCompanySource.at(0).dirty = true;
                }
            }
            else {
                $scope.divisionCurrencyCodeCtrl.selectedIndex = -1;
                $scope.divisionCurrencyCodeCtrl.value("");
            }
        });

        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();

        $scope.MelissaAutoComplete("DIVISION");
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }
    $scope.melissaAddressCount = 0;
    $scope.officeListViewOnEdit = function (e) {
        this.element.find(".k-update-button").unbind('click');
        this.element.find(".k-update-button").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();

            var validatorDiv;
            if ($(".office-details").length && $scope.showGrid) {
                validatorDiv = $(".office-details");
            } else {
                validatorDiv = $("#addOfficeListView");
            }

            var validator = validatorDiv.kendoValidator({
                rules: {
                    lawFirmvalidation: function (input) {
                        if (input.is("[name='officeLawFirmComboBox']") && input[0].value === "") {
                            return false;
                        }
                        return true;
                    },
                    officevalidation: function (input) {
                        if (input.is("[name='Office']") && input[0].value === '') {
                            return false;
                        }
                        return true;
                    },
                    addr1validation: function (input) {
                        if (input.is("[name='Addr1']") && input[0].value === '') {
                            return false;
                        }
                        return true;
                    },
                    cityvalidation: function (input) {
                        if (input.is("[name='City']") && input[0].value === '') {
                            return false;
                        }
                        return true;
                    },
                    postalcodevalidation: function (input) {
                        if (input.is("[name='PostalCode']") && input[0].value === '') {
                            return false;
                        }
                        return true;
                    },
                    emailvalidation: function (input) {
                        if (input.is("[name='Email']") && $scope.ParentCompanyName == 'Progressive') {
                            return true;
                        } else
                            if (input.is("[name='Email']") && input[0].value === '') {
                                return false;
                            } else
                                return true;
                    },
                    countryvalidation: function (input) {
                        if (input.is("[name='country']") && input[0].value === "") {
                            return false;
                        }
                        return true;
                    },
                    statevalidation: function (input) {
                        if (input.is("[name='state']") && input[0].value === "" && input[0].textContent !== "No Valid States") {
                            input.attr("data-statevalidation-msg", "Selection required");
                            return false;
                        }
                        return true;
                    },
                    phonevalidation: function (input) {
                        if (input.is("[name='Phone']") && input[0].value !== '') {
                            if (input.is("[name='Phone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    tollvalidation: function (input) {
                        if (input.is("[name='Tollfree']") && input[0].value !== '') {
                            if (input.is("[name='Tollfree']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    faxvalidation: function (input) {
                        if (input.is("[name='Fax']") && input[0].value !== '') {
                            if (input.is("[name='Fax']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    firmtaxidvalidation: function (input) {
                        if (input.is("[name='FirmtaxId']") && input[0].value === "") {
                            input.attr("k-firmtaxidvalidation-msg", "Tax ID is required");
                            return false;
                        }

                        return true;
                    }
                }
            }).data("kendoValidator");

            if (validator != null) {
                if (validator.validate()) {
                    if (validatorDiv.selector == "#addOfficeListView") {
                        localStorageService.add("cDirty", 'false');
                        $scope.officeDetailCompanySourceNew.sync();
                    } else {
                        $scope.listViewOffice.dataSource.sync();
                    }
                }
            }
        });
        $scope.showNewLawFirm = false;
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        //added for validation
        $("#OfficePhone").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("#OfficeToll").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("#OfficeFax").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });

        $scope.closeFilter();
        $scope.listViewOffice = this;

        //Initialize a scope variable for the current lawfirm company details source
        $scope.OfficeDetailDataSource = this.dataSource;
        $scope.stateOfficeCtrl = this.element.find(".state").find("select").data("kendoComboBox");

        if (this.element.find("#StatusOfficeA")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'A';
        else if (this.element.find("#StatusOfficeI")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'I';
        else
            $scope.statusInitialValueOnLawFirmEdit = false;

        //Initializing OfficeTypeCD to be equal to CompanyTypeCode. Not sure if this is correct!!!
        if (typeof $scope.lawfirmDetailCompanySource !== 'undefined') {
            $scope.OfficeDetailDataSource.at(0).OfficeTypeCD = $scope.lawfirmDetailCompanySource.at(0).CompanyTypeCode;
        }

        //Set selected value in 'Country' comboBox with the value from datasource
        $scope.countryOfficeCtrl = this.element.find(".country").find("select").data("kendoComboBox");
        var countryVal = this.dataSource.at(0).CountryCode;
        $scope.countryOfficeCtrl.select(function (dataItem) {
            return dataItem.CountryID === countryVal;
        });

        $scope.countryOfficeCtrl.unbind('change');
        $scope.countryOfficeCtrl.unbind('select');
        $scope.countryOfficeCtrl.bind('change', $scope.CountryOfficeComboBoxOnChange);
        $scope.countryOfficeCtrl.bind('select', $scope.CountryOfficeComboBoxOnSelect);


        //Set state comboBox selected value from the grid
        $scope.officeStateValue = this.dataSource.at(0).StateCode;
        $scope.officeSetState = true;
        $scope.stateOfficeCtrl.unbind('dataBound');
        $scope.stateOfficeCtrl.bind('dataBound', function () {
            if ($scope.showGrid || !$scope.officeSetState) {
                if (typeof $scope.countryOfficeCtrl.selectedIndex !== 'undefined' && $scope.countryOfficeCtrl.selectedIndex !== -1 && $scope.countryOfficeCtrl.value() !== "") {
                    if (this.dataSource.total() === 0) {
                        this.dataSource.insert(0, {
                            State: "No Valid States", StateId: "0"
                        });
                        this.select(0);
                    }
                    else {
                        this.input.attr("placeholder", "Selection Required");
                        this.value(null);
                    }
                }
                else {
                    this.input.attr("placeholder", "Must Select Country First");
                    this.value(null);
                }
            }
            if ($scope.officeSetState) {
                $scope.officeSetState = false;
                this.select(function (dataItem) {
                    return dataItem.StateCd === $scope.officeStateValue;
                });
            }
        });
        $scope.stateOfficeCtrl.unbind('select');
        $scope.stateOfficeCtrl.bind('select', $scope.StateOfficeComboBoxOnSelect);
        $scope.stateOfficeCtrl.unbind('change');
        $scope.stateOfficeCtrl.bind('change', function (e) {
            if (typeof $scope.stateOfficeCtrl.selectedIndex === 'undefined' || $scope.stateOfficeCtrl.selectedIndex === -1 || $scope.stateOfficeCtrl.value() === "") {
                $scope.stateOfficeCtrl.selectedIndex = -1;
                $scope.stateOfficeCtrl.value("");
            }

            $scope.EnableVerAddressBtn('DIVISION_OFFICE');
        });
        $scope.CountryOfficeComboBoxOnChange();
        
        var sourceOfficeCodes = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getDivisionOfficeCodesAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId
                    }
                }
            }
        });
        $scope.officeCodeCtrl = this.element.find(".OfficeCode").find("select").data("kendoComboBox");
        $scope.officeCodeCtrl.setDataSource(sourceOfficeCodes); 
        //LSS-11425  $scope.officeCodeValue = parseInt(this.dataSource.at(0).OfficeCode);
        if (this.dataSource.at(0).OfficeCode.trim() !== "") {
            $scope.officeCodeValue = parseInt(this.dataSource.at(0).OfficeCode);
        }
        else {
            $scope.officeCodeValue = this.dataSource.at(0).OfficeCode;
        }//LSS-11425 end
        $scope.officeCodeCtrl.unbind('dataBound');
        $scope.officeCodeCtrl.bind('dataBound', function () {
            $scope.officeCodeCtrl.select(function (dataItem) {
                return dataItem.OfficeCode == $scope.officeCodeValue;
            });
        });
        $scope.officeCodeCtrl.unbind('change');
        $scope.officeCodeCtrl.bind('change', function (e) {
            if (typeof $scope.officeCodeCtrl.selectedIndex === 'undefined' || $scope.officeCodeCtrl.selectedIndex === -1 || $scope.officeCodeCtrl.value() === "") {
                $scope.officeCodeCtrl.selectedIndex = -1;
                $scope.officeCodeCtrl.value("");
            }
            else {
                if ($scope.showNewOffice) {
                    $scope.officeDetailCompanySourceNew.at(0).OfficeCode = this.dataItem(e.sender.selectedIndex).OfficeCode;
                    $scope.officeDetailCompanySourceNew.at(0).dirty = true;
                } else {
                    $scope.lawfirmDetailOfficeSource.at(0).OfficeCode = this.dataItem(e.sender.selectedIndex).OfficeCode;
                    $scope.lawfirmDetailOfficeSource.at(0).dirty = true;
                }
            }
        });

        var sourceRelatedOffices = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getDivisionRelatedOfficesAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId
                    }
                }
            }
        });

        $scope.relatedOfficeCtrl = this.element.find(".RelatedOffice").find("select").data("kendoComboBox");
        $scope.relatedOfficeCtrl.setDataSource(sourceRelatedOffices);
        //LSS-11425 $scope.relatedOfficeValue = parseInt(this.dataSource.at(0).RelatedOfficeID);
        if (this.dataSource.at(0).RelatedOfficeID == "0") this.dataSource.at(0).RelatedOfficeID = "";
        if (this.dataSource.at(0).RelatedOfficeID !== "") {
            $scope.relatedOfficeValue = parseInt(this.dataSource.at(0).RelatedOfficeID);
        }
        else {
            $scope.relatedOfficeValue = this.dataSource.at(0).RelatedOfficeID;
        }//LSS-11425 end
        $scope.relatedOfficeCtrl.unbind('dataBound');

        $scope.relatedOfficeCtrl.bind('dataBound', function () {
            $scope.relatedOfficeCtrl.select(function (dataItem) {
                return dataItem.RelatedOfficeID === $scope.relatedOfficeValue;
            });
        });
        $scope.relatedOfficeCtrl.unbind('change');
        $scope.relatedOfficeCtrl.bind('change', function (e) {
            if (typeof $scope.relatedOfficeCtrl.selectedIndex === 'undefined' || $scope.relatedOfficeCtrl.selectedIndex === -1 || $scope.relatedOfficeCtrl.value() === "") {
                $scope.relatedOfficeCtrl.selectedIndex = -1;
                $scope.relatedOfficeCtrl.value("");
            }
            else {
                if ($scope.showNewOffice) {
                    $scope.officeDetailCompanySourceNew.at(0).RelatedOfficeID = this.dataItem(e.sender.selectedIndex).RelatedOfficeID;
                    $scope.officeDetailCompanySourceNew.at(0).dirty = true;
                } else {
                    $scope.lawfirmDetailOfficeSource.at(0).RelatedOfficeID = this.dataItem(e.sender.selectedIndex).RelatedOfficeID;
                    $scope.lawfirmDetailOfficeSource.at(0).dirty = true;
                }
            }
        });

        if ($scope.showGrid) {
            $scope.primaryContactCtrl = this.element.find(".PrimaryContacts");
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
            sourceContacts.unbind('change');
            sourceContacts.bind('change', function () {
                if (!contactDataSourceChanging) {
                    contactDataSourceChanging = true;
                    this.insert(0, { EmpID: 0, EmpName: "" });
                    contactDataSourceChanging = false;
                }
            });
            var primaryContactIdVal = this.dataSource.at(0).PrimaryContactId;

        } else {
            $scope.OfficeLawFirmCtrl = this.element.find("#officeLawFirmComboBox").data("kendoComboBox");
            $scope.OfficeLawFirmCtrl.unbind("dataBound");
            $scope.OfficeLawFirmCtrl.bind("dataBound", $scope.divisionCtrlDataBound);
            $scope.OfficeLawFirmCtrl.unbind('change');
            $scope.OfficeLawFirmCtrl.bind('change', $scope.officeLawFirmComboBoxChange);
        }

        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();

        if ($scope.melissaAddressCount == 0) {
            $scope.MelissaAutoComplete("DIVISION_OFFICE");
            $scope.melissaAddressCount = 1;
        }
    }

    $scope.logonStatusDataSource = new kendo.data.DataSource({
        data: [
            { LogonStatusID: "", LogonStatusName: "None" },
            { LogonStatusID: "A", LogonStatusName: "Active" },
            { LogonStatusID: "I", LogonStatusName: "Inactive" },
            { LogonStatusID: "L", LogonStatusName: "Locked" }
        ]
    });

    $scope.divisionCtrlDataBound = function () {

    }

    $scope.rateOfficeCtrlDataBound = function () {
        if ((this.dataSource.data().length > 0) && ($scope.currentOfficeID !== null)) {
            this.select(function (dataItem) {
                return dataItem.OfficeID === $scope.currentOfficeID;
            });
            this.trigger("change");
        }
    }

    $scope.rateEmployeeCtrlDataBound = function () {
        if (this.dataSource.data().length > 0) {
            if ($scope.currentEmployeeID !== null) {
                this.select(function (dataItem) {
                    return dataItem.EmployeeID === $scope.currentEmployeeID;
                });
                this.trigger("change");
            }
        }
    }

    $scope.employeeListViewOnEdit = function (event) {
        this.element.find(".k-update-button").unbind('click');
        this.element.find(".k-update-button").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();

            var validator = $(".employee-details").kendoValidator({
                rules: {
                    firstnamevalidation: function (input) {
                        if (input.is("[name='FirstName']") && input[0].value === '') {
                            return false;
                        }
                        return true;
                    },
                    lastnamevalidation: function (input) {
                        if (input.is("[name='LastName']") && input[0].value === '') {
                            return false;
                        }
                        return true;
                    },
                    usergroupvalidation: function (input) {
                        if (input.is("[name='UserGroupCode']") && input[0].value === '') {
                            return false;
                        }
                        return true;
                    },
                    categorycodevalidation: function (input) {
                        if (input.is("[name='categoryCode']") && input[0].value === '') {
                            return false;
                        }
                        return true;
                    },
                    Divisionvalidation: function (input) {
                        if ((input.is("[name='Division']"))) {
                            if ((input.is("[name='Division']") && input[0].value === '') || (input.is("[name='Division']") && input[0].value === '0')) {
                                return false;
                            }
                        }
                        return true;
                    },
                    officevalidation: function (input) {
                        if ((input.is("[name='Office']") && input[0].value === '') || (input.is("[name='Office']") && input[0].value === '0')) {
                            return false;
                        }
                        return true;
                    },
                    timekeepervalidation: function (input) {
                        if (input.is("[name='TimekeeperInit']") && input[0].value === "") {
                            return false;
                        }
                        return true;
                    },
                    culturevalidation: function (input) {
                        if (input.is("[name='culture']") && input[0].value === "") {
                            return false;
                        }
                        return true;
                    },
                    Titlevalidation: function (input) {
                        if (input.is("[name='Title']") && input[0].value === "" && $scope.IsProgressive == 'Y') {
                            return false;
                        }
                        return true;
                    },
                    phonevalidation: function (input) {
                        if (input.is("[name='Phone']") && input[0].value !== '') {
                            if (input.is("[name='Phone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    cellphonevalidation: function (input) {
                        if (input.is("[name='CellPhone']") && input[0].value !== '') {
                            if (input.is("[name='CellPhone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    tollvalidation: function (input) {
                        if (input.is("[name='Tollfree']") && input[0].value !== '') {
                            if (input.is("[name='Tollfree']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    faxvalidation: function (input) {
                        if (input.is("[name='Fax']") && input[0].value !== '') {
                            if (input.is("[name='Fax']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    }
                },
                messages: {
                    Divisionvalidation: "Selection required"
                }
            }).data("kendoValidator");

            if (validator != null) {
                if (validator.validate()) {
                    $scope.listViewEmployee.dataSource.sync();
                }
            }
        });

        $scope.showNewLawFirm = false;
        $scope.showNewOffice = false;
        $scope.showNewRate = false;
        $scope.checkboxModel.AddTkRates = false;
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
        this.element.find(".UserGroupCode").unbind("focus");
        $('#UserGroupCode').data("kendoComboBox").list.width("auto");
        this.element.find(".UserGroupCode").bind("focus", function () {
            userGroupCodeCtrl.open();
        });
        this.element.find(".LoginStatusCode").unbind("focus");
        this.element.find(".LoginStatusCode").bind("focus", function () {
            logonStatusCtrl.open();
        });

        $("#EmployeePhone").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("#EmployeeCellPhone").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("#EmployeeFax").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });

        logonStatusCtrl.unbind("change");
        logonStatusCtrl.bind("change", $scope.LoginStatusCodeComboBoxChange);
        logonStatusCtrl.input.unbind("keydown keypress");
        logonStatusCtrl.input.bind("keydown keypress", $scope.LoginStatusCodeComboBoxKeyDown);

        var companyTypeCode = $scope.showGrid
            ? $scope.lawfirmDetailCompanySource.at(0).CompanyTypeCode
            : "D";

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

        userGroupCodeCtrl.unbind('change');
        userGroupCodeCtrl.bind('change', userGroupComboClear);

        function userGroupComboClear(e) {
            if (this.value() && this.selectedIndex == -1) {
                userGroupCodeCtrl.value('');
            }
        }

        //var userGroupCodeVal = this.dataSource.at(0).UserGroupCode;
        userGroupCodeCtrl.unbind('dataBound');
        userGroupCodeCtrl.bind('dataBound', function () {
            this.input.attr("placeholder", "Selection Required");
            if ($scope.IsNewEmp)
                this.value("");
            $scope.IsNewEmp = false;
        });

        //Set selected value in 'Culture' comboBox with the value from datasource
        var cultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        this.element.find(".culture").unbind("focus");
        this.element.find(".culture").bind("focus", function () {
            cultureCtrl.open();
        });
        var cultureVal = this.dataSource.at(0).Culture;
        cultureCtrl.select(function (dataItem) {
            return dataItem.Culture === cultureVal;
        });

        cultureCtrl.unbind('select');
        cultureCtrl.bind('select', $scope.EmployeeCultureComboBoxOnSelect);
        cultureCtrl.unbind('change');
        cultureCtrl.bind('change', function (e) {
            if (typeof cultureCtrl.selectedIndex === 'undefined' || cultureCtrl.selectedIndex === -1 || cultureCtrl.value() === "") {
                cultureCtrl.selectedIndex = -1;
                cultureCtrl.value("");
            }
        });

        logonStatusCtrl.setDataSource($scope.logonStatusDataSource);
        var logonStatusVal = (this.dataSource.at(0).LoginStatusCode === "") ? 'I' : this.dataSource.at(0).LoginStatusCode;
        logonStatusCtrl.unbind('dataBound');
        logonStatusCtrl.bind('dataBound', function () {
            logonStatusCtrl.select(function (dataItem) {
                return dataItem.LogonStatusID === logonStatusVal;
            });
        });

        logonStatusCtrl.trigger('dataBound');
        logonStatusCtrl.trigger('change');

        if ($scope.showGrid) {
            $scope.currentPrimaryContact = $scope.lawfirmDetailOfficeSource.at(0).PrimaryContact;
            $scope.employeeContact = $scope.lawfirmDetailEmployeeSource.at(0).FirstName + " " + $scope.lawfirmDetailEmployeeSource.at(0).MidInitial + " " + $scope.lawfirmDetailEmployeeSource.at(0).LastName;

            $scope.divisionIDCtrl = this.element.find(".DivisionID").find("select").data("kendoComboBox");
            $scope.officeIDCtrl = this.element.find(".OfficeID").find("select").data("kendoComboBox");

            var sourceDivision = $scope.SearchDivisionDataSource;
            $scope.inEditMode = true;
            $scope.divisionIDCtrl.setDataSource(sourceDivision);
            $scope.empDivisionIDValue = parseInt(this.dataSource.at(0).CompanyID);
            $scope.divisionIDCtrl.unbind('dataBound');
            $scope.divisionIDCtrl.bind('dataBound', function () {
                $scope.divisionIDCtrl.select(function (dataItem) {
                    return dataItem.DivisionID === $scope.empDivisionIDValue;
                });
                $scope.divisionIDCtrl.trigger("change");
            });

            var sourceOffice = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: lawfirmOfficeAPI,
                        data: {
                            EnvID: localStorageService.get("userProfileData").EnvId,
                            DivID: $scope.divisionIDCtrl.value() || "0",
                            EmpCode: $scope.lawfirmDetailEmployeeSource.at(0).EmployeeID
                        }
                    }
                }
            });
            $scope.officeIDCtrl.setDataSource(sourceOffice);
            $scope.officeIDCtrl.unbind('change');
            $scope.officeIDCtrl.bind('change', officeComboClear);

            function officeComboClear(e) {
                if (this.value() && this.selectedIndex == -1) {
                    $scope.officeIDCtrl.value('');
                }
            }

            $scope.officeIDCtrl.unbind('dataBound');
            $scope.officeIDCtrl.bind('dataBound', function () {
                $scope.officeIDCtrl.select(function (dataItem) {
                    return dataItem.OfficeID === $scope.lawfirmDetailOfficeSource.at(0).OfficeID;
                });
            });
        } else {
            $scope.officeIDCtrl = this.element.find(".OfficeID").find("select").data("kendoComboBox");
            $scope.officeIDCtrl.value("empty");
            $scope.EmployeeLawFirmCtrl = this.element.find("#employeeLawFirmComboBox").data("kendoComboBox");
            $scope.EmployeeOfficeCtrl = this.element.find('#employeeOfficeComboBox').data("kendoComboBox");
            $scope.EmployeeLawFirmCtrl.unbind("dataBound");
            $scope.EmployeeLawFirmCtrl.bind("dataBound", $scope.divisionCtrlDataBound);
            $scope.EmployeeLawFirmCtrl.unbind('change');
            $scope.EmployeeLawFirmCtrl.bind('change', $scope.EmployeeLawFirmComboBoxChange);
            $scope.EmployeeOfficeCtrl.unbind('change');

            $scope.EmployeeOfficeCtrl.bind('change', function (e) {
                if (typeof $scope.EmployeeOfficeCtrl.selectedIndex === 'undefined' || $scope.EmployeeOfficeCtrl.selectedIndex === -1 || $scope.EmployeeOfficeCtrl.value() === "") {
                    $scope.EmployeeOfficeCtrl.selectedIndex = -1;
                    $scope.EmployeeOfficeCtrl.value("");
                }

                $scope.currentPrimaryContact = $scope.EmployeeOfficeCtrl.dataItem().PrimaryContact;
            });
        }
        var empId = 0;
        if (!$scope.showNewEmployee) {
            empId = $scope.lawfirmDetailEmployeeSource.at(0).EmployeeID;
        }

        var managerSource = {
            transport: {
                read: {
                    url: getDivisionEmployeesAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId,
                        employeeID: empId
                    }
                }
            }
        }
        $('#DivisionComboBox').data("kendoComboBox").list.width("auto");
        var managerCtrl = this.element.find(".manager").find("select").data("kendoComboBox");
        managerCtrl.setDataSource(managerSource);
        var managerVal = this.dataSource.at(0).EmpManagerID;

        managerCtrl.unbind('dataBound');
        managerCtrl.bind('dataBound', function () {
            managerCtrl.select(function (dataItem) {
                return dataItem.EmployeeID === parseInt(managerVal, 10);
            });
        });
        managerCtrl.unbind('select');
        managerCtrl.bind('select', $scope.EmployeeManagerComboBoxOnSelect);

        managerCtrl.unbind('change');
        managerCtrl.bind('change', function (e) {
            if (typeof managerCtrl.selectedIndex === 'undefined' || managerCtrl.selectedIndex === -1 || managerCtrl.value() === "") {
                managerCtrl.selectedIndex = -1;
                managerCtrl.value("");
            }
        });

        var categoryCodeDataSource = {
            transport: {
                read: {
                    url: getDivisioncategoryCodesAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        empId: localStorageService.get("userProfileData").EmployeeId
                    }
                }
            }
        };

        var categorycodeCtrl = this.element.find(".categoryCode").find("select").data("kendoComboBox");
        categorycodeCtrl.setDataSource(categoryCodeDataSource);

        var categcodeVal = this.dataSource.at(0).CatgCode;

        categorycodeCtrl.bind('dataBound');
        categorycodeCtrl.bind('dataBound', function () {
            categorycodeCtrl.select(function (dataItem) {
                return dataItem.CategoryCode === categcodeVal;
            });
        });
        categorycodeCtrl.unbind('select');
        categorycodeCtrl.bind('select', $scope.EmployeeCatgCodeComboBoxOnSelect);
        categorycodeCtrl.unbind('change');
        categorycodeCtrl.bind('change', function (e) {
            if (typeof categorycodeCtrl.selectedIndex === 'undefined' || categorycodeCtrl.selectedIndex === -1 || categorycodeCtrl.value() === "") {
                categorycodeCtrl.selectedIndex = -1;
                categorycodeCtrl.value("");
            }
        });

        //Set selected value in 'Culture' comboBox with the value from datasource
        $scope.EmployeeCultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        var cultureVal = (this.dataSource.at(0).Culture === "") ? 'en-US' : this.dataSource.at(0).Culture;
        $scope.EmployeeCultureCtrl.select(function (dataItem) {
            return dataItem.Culture === cultureVal;
        });

        $scope.EmployeeCultureCtrl.unbind('select');
        $scope.EmployeeCultureCtrl.bind('select', $scope.CultureComboBoxOnSelect);
    };

    $scope.LoginStatusCodeComboBoxChange = function (e) {
        var logonStatusVal = $('#LoginStatusCode').data("kendoComboBox").value();
        $scope.statusInitialValueOnLawFirmEditLogON = logonStatusVal;
        var label = $('#userIdLabel');
        if (logonStatusVal === "I" || logonStatusVal === "L") {
            if ($scope.listViewEmployee.dataSource.at(0).EmployeeID == null) {
                $('#UserID').val('');
            }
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
                if (typeof label !== 'undefined' && !label.hasClass('requiredFieldLabel')) {
                    label.addClass('requiredFieldLabel');
                }
                $("#UserID_validationMessage").show();
            }
        }
        localStorageService.add("logonStatusVal", logonStatusVal);
    }

    $scope.LoginStatusCodeComboBoxKeyDown = function (event) {
        if (event.which === 9) {
            $scope.LoginStatusCodeComboBoxChange();
        }
    }

    $scope.lawFirmListViewClosing = function (e) {
        if (e != undefined) {
            $scope.isExpandedRow = false;
            $scope.closingListViewId = e.sender.element[0].id;

            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $('#' + $scope.closingListViewId).data("kendoListView").cancel();
                                $scope.ignoreDirty = true;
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
                $scope.ignoreDirty = false;
                $scope.lawFirmListViewClosingMethod(e);
            }
        }
    }

    $scope.lawFirmListViewEditingClosing = function (e) {

        $scope.melissaAddressCount = 0;
        if (!$scope.ignoreDirtyFromEdit) {
            $scope.detailsListViewClassName = e.sender.element[0].className.split(' ')[0];

            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $('.' + $scope.detailsListViewClassName).data("kendoListView").cancel();
                                $scope.ignoreDirty = true;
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
                $scope.ignoreDirty = false;
            }
        }
        else {
            e.preventDefault();
            if (typeof $scope.CurrentListView !== 'undefined' && $scope.CurrentListView !== null) {
                var listView = $scope.CurrentListView;
                $scope.CurrentListView = null;
                setTimeout(function () { listView.edit(listView.element.children().first()); });
            }
            $scope.ignoreDirtyFromEdit = false;
        }
    }

    $scope.checkForOpenedListView = function (listViewCallback) {
        $scope.listViewCallback = listViewCallback;
        var listView = null;
        if ($scope.openedListViewId!=='')
         listView = $('#' + $scope.openedListViewId).data("kendoListView");
     
        if (typeof listView !== 'undefined' && listView !== null) {
            if ($scope.checkForDirty(listView) && !$scope.ignoreDirty) {
                bootbox.dialog({
                    message: "Do you want to exit without saving?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                $scope.ignoreDirty = true;

                                listViewCallback();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                        }
                    }
                });
            }
            else {
                $scope.ignoreDirty = true;
                listViewCallback();
            }
        }
        else {
            $scope.ignoreDirty = true;
            listViewCallback();
        }
    }

    $scope.checkForDirty = function (listView) {
        var isDirty = false;
        $.each(listView.dataSource.data(), function (index, data) {
            if (data.dirty) {
                isDirty = true;
            }
        });
        return isDirty;
    }

    $scope.lawFirmListViewClosingMethod = function (e) {
        if (!$scope.preventSearchFromShowing) {
            $scope.ToggleActiveButtons();
        }
        $scope.showNewLawFirm = false;
        $scope.showNewOffice = false;
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        $scope.showGrid = true;
        $scope.theGrid.refresh();
        $scope.currentOfficeID = null;
        $scope.currentEmployeeID = null;
    }

    $scope.addLawFirmListViewDataBound = function (e) {
        if (e.sender.dataSource.total() > 0) {
            $scope.showGrid = false;
            $scope.showNewLawFirm = true;
            $scope.showNewOffice = true;
            $scope.showNewEmployee = true;
            $scope.showNewRate = true;
        }
    }

    $scope.PayTypeComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).PayType = e.item.text();
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.CultureComboBoxOnSelect = function (e) {
        if ($scope.lawfirmDetailCompanyDataSource != undefined && e.sender.element[0].id != "ctrlEECulture") {
            $scope.lawfirmDetailCompanyDataSource.at(0).Culture = e.item.text();
            $scope.lawfirmDetailCompanyDataSource.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
        }
        else if ($scope.showNewEmployee) {
            $scope.employeeDetailCompanySourceNew.at(0).Culture = e.item.text();
            $scope.employeeDetailCompanySourceNew.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.employeeDetailCompanySourceNew.at(0).dirty = true;
        }
        else if (!$scope.showNewEmployee) {
            $scope.lawfirmDetailEmployeeSource.at(0).Culture = this.dataItem(e.item.index()).Culture;
            $scope.lawfirmDetailEmployeeSource.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
        }
    }

    $scope.EmployeeCultureComboBoxOnSelect = function (e) {
        if ($scope.showNewEmployee) {
            $scope.employeeDetailCompanySourceNew.at(0).Culture = this.dataItem(e.item.index()).Culture;
            $scope.employeeDetailCompanySourceNew.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.employeeDetailCompanySourceNew.at(0).dirty = true;
        } else {
            $scope.lawfirmDetailEmployeeSource.at(0).Culture = this.dataItem(e.item.index()).Culture;
            $scope.lawfirmDetailEmployeeSource.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
        }
    }

    $scope.EmployeeManagerComboBoxOnSelect = function (e) {
        if ($scope.showNewEmployee) {
            $scope.employeeDetailCompanySourceNew.at(0).EmpManagerID = this.dataItem(e.item.index()).EmployeeID;
            $scope.employeeDetailCompanySourceNew.at(0).EmpManagerDesc = this.dataItem(e.item.index()).EmployeeName;
            $scope.employeeDetailCompanySourceNew.at(0).dirty = true;
        } else {
            $scope.lawfirmDetailEmployeeSource.at(0).EmpManagerID = this.dataItem(e.item.index()).EmployeeID;
            $scope.lawfirmDetailEmployeeSource.at(0).EmpManagerDesc = this.dataItem(e.item.index()).EmployeeName;
            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
        }
    }
    $scope.EmployeeCatgCodeComboBoxOnSelect = function (e) {
        if ($scope.showNewEmployee) {
            $scope.employeeDetailCompanySourceNew.at(0).CatgCode = this.dataItem(e.item.index()).CategoryCode;
            $scope.employeeDetailCompanySourceNew.at(0).CatgCodeDesc = this.dataItem(e.item.index()).CategoryDesc;
            $scope.employeeDetailCompanySourceNew.at(0).dirty = true;
        } else {
            $scope.lawfirmDetailEmployeeSource.at(0).CatgCode = this.dataItem(e.item.index()).CategoryCode;
            $scope.lawfirmDetailEmployeeSource.at(0).CatgCodeDesc = this.dataItem(e.item.index()).CategoryDesc;
            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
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

    $scope.StateComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).StateCode = this.dataItem(e.item.index()).StateCd;
        $scope.lawfirmDetailCompanyDataSource.at(0).StateId = this.dataItem(e.item.index()).StateId;
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.CountryComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).StateCode = "";
        $scope.lawfirmDetailCompanyDataSource.at(0).StateId = "";
    }

    $scope.CountryComboBoxOnChange = function (e) {
        if (typeof $scope.countryCtrl.selectedIndex === 'undefined' || $scope.countryCtrl.selectedIndex === -1 || $scope.countryCtrl.value() === "") {
            $scope.countryCtrl.value("");
            if (typeof this.input !== 'undefined') {
                this.input.attr("placeholder", "Selection Required");
            }
            $scope.stateCtrl.setDataSource([]);
        }
        else {
            if ($scope.countryCtrl.value() !== "") {
                $scope.EnableVerAddressBtn('DIVISION');
                if ($scope.lawfirmDetailCompanyDataSource.at(0).CountryCode !== $scope.countryCtrl.value()) {
                    $scope.lawfirmDetailCompanyDataSource.at(0).CountryCode = $scope.countryCtrl.value();
                    $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
                }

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
            else {
                $scope.countryCtrl.selectedIndex = -1;
            }
        }
    }

    $scope.ToggleActiveButtons = function (id) {
        switch (id) {
            case '#addLawfirmBtn':
                $("#addLawfirmBtn").addClass('active');
                $("#addOfficeBtn").removeClass('active');
                $("#addEmployeeBtn").removeClass('active');
                break;
            case '#addOfficeBtn':
                $("#addLawfirmBtn").removeClass('active');
                $("#addOfficeBtn").addClass('active');
                $("#addEmployeeBtn").removeClass('active');
                break;
            case '#addEmployeeBtn':
                $("#addLawfirmBtn").removeClass('active');
                $("#addOfficeBtn").removeClass('active');
                $("#addEmployeeBtn").addClass('active');
                break;
            default:
                $("#addLawfirmBtn").removeClass('active');
                $("#addOfficeBtn").removeClass('active');
                $("#addEmployeeBtn").removeClass('active');
                break;
        }
    }
    $scope.SaveDivisionFormOnenter = function (value) {
        $('#' + value).trigger('click');
    };
    $scope.addDivision = function () {
        $scope.addDivMethod = $scope.addDivisionMethod();
        $scope.checkForOpenedListView($scope.addDivMethod);
        SetFocus('LawFirmName', 500, 1);

        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();
    }

    $scope.addDivisionMethod = function () {
        $scope.ignoreDirty = false;
        $scope.isExpandedRow = false;
        $scope.openedListViewId = 'addLawfirmListView';
        $scope.ToggleActiveButtons("#addLawfirmBtn");
        $scope.preventSearchFromShowing = true;
        $scope.addLawfirmListView = $("#addLawfirmListView").data("kendoListView");

        $scope.addLawfirmListView.unbind("dataBound");
        $scope.addLawfirmListView.unbind("edit");
        $scope.addLawfirmListView.unbind("cancel");

        $scope.addLawfirmListView.bind("dataBound", $scope.addLawFirmListViewDataBound);
        $scope.addLawfirmListView.bind("edit", $scope.lawFirmListViewOnEdit);
        $scope.addLawfirmListView.bind("cancel", $scope.lawFirmListViewClosing);

        $scope.addLawfirmListView.remove($scope.addLawfirmListView.element.children().first());
        $scope.MelissaAutoComplete('DIVISION');
        setTimeout(function () {
            $scope.addLawfirmListView.add();
            if (typeof $scope.AddAnother !== 'undefined' && $scope.AddAnother == true) {
                $scope.AddAnother = false;
                $scope.checkboxModel.AddAnotherLawFirm = true;
                $scope.checkboxModel.AddLawFirmOffice = false;
                $('#AddAnotherLawFirm').prop('checked', true);
            } else {
                $scope.checkboxModel.AddAnotherLawFirm = false;
                $scope.checkboxModel.AddLawFirmOffice = true;
            }
            $scope.addLawfirmListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            if ($scope.checkboxModel.AddLawFirmOffice)
                $('#AddLawFirmOffice').prop('checked', true);
            $scope.preventSearchFromShowing = false;
            $("#StatusA").prop("checked", true);
        }, 100);
    }

    $scope.addOffice = function (lawfirm, addr1, addr2, addr3, city, postalCode, countryCode, stateCode, $event) {
        $scope.melissaAddressCount = 0;
        if (typeof lawfirm == 'undefined') {
            var lfVal = "";
            if (($('#DivisionComboBox').data("kendoComboBox").value() || "") != "") {
                lfVal = $('#DivisionComboBox').data("kendoComboBox").text();
            }
            else {
                if ($scope.isExpandedRow) {
                    lfVal = $scope.companyNamecurrentRow;
                }
            }
            
            var resultData;
            $.ajax({
                url: lawFirmAddressDataAPI,
                dataType: "json",
                data: {
                    sEnvId: localStorageService.get("userProfileData").EnvId,
                    iCompanyID: -1,
                    sCompanyName: $('#DivisionComboBox').data("kendoComboBox").value()
                },
                async: false,
                cache: false,
                success: function (result) {
                    resultData = result;
                },
                error: function (result) {
                    console.log(result)
                }
            });

            lawfirm = lfVal;
            addr1 = resultData.Address1;
            addr2 = resultData.Address2;
            addr3 = resultData.Address3;
            city = resultData.City;
            postalCode = resultData.PostalCode;
            countryCode = resultData.CountryCode;
            stateCode = resultData.StateCode;
            if (stateCode == "")
                stateCode = 0;
        }
        if ($event)
            $event.preventDefault();
        $scope.addOfficeParameters = {
            lawfirm: lawfirm,
            addr1: addr1,
            addr2: addr2,
            addr3: addr3,
            city: city,
            postalCode: postalCode,
            countryCode: countryCode,
            stateCode: stateCode
        }
        $scope.checkForOpenedListView($scope.addOfficeMethod);
        SetFocus('officeLawFirmComboBox', 2000, 2);

        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();
    }
    
    $scope.addOfficeMethod = function (lawfirm, addr1, addr2, addr3, city, postalCode, countryCode, stateCode) {
        if ($scope.addOfficeParameters) {
            var lawfirm = $scope.addOfficeParameters.lawfirm;
            var addr1 = $scope.addOfficeParameters.addr1;
            var addr2 = $scope.addOfficeParameters.addr2;
            var addr3 = $scope.addOfficeParameters.addr3;
            var city = $scope.addOfficeParameters.city;
            var postalCode = $scope.addOfficeParameters.postalCode;
            var countryCode = $scope.addOfficeParameters.countryCode;
            var stateCode = $scope.addOfficeParameters.stateCode;
        }
        $scope.isExpandedRow = false;
        $scope.ignoreDirty = false;
        $scope.openedListViewId = 'addOfficeListView';
        $scope.ToggleActiveButtons("#addOfficeBtn");
        $scope.preventSearchFromShowing = true;
        $scope.addOfficeListView = $("#addOfficeListView").data("kendoListView");

        $scope.addLawfirmListView.unbind("dataBound");
        $scope.addLawfirmListView.unbind("edit");
        $scope.addLawfirmListView.unbind("cancel");

        $scope.addOfficeListView.bind("dataBound", $scope.addLawFirmListViewDataBound);
        $scope.addOfficeListView.bind("edit", $scope.officeListViewOnEdit);
        $scope.addOfficeListView.bind("cancel", $scope.lawFirmListViewClosing);
        $scope.checkboxModel.AddAnotherOffice = false;
        $scope.checkboxModel.AddLawFirmOfficeEmployees = true;
        
        $scope.addOfficeListView.remove($scope.addOfficeListView.element.children().first());
        setTimeout(function () {
            $scope.addOfficeListView.add();
            $scope.addOfficeListView.element.find(".edit-buttons").addClass("edit-btns-margin");

            if (typeof lawfirm !== 'undefined') {
                var lawFirmOfficeCtrl = $scope.addOfficeListView.element.find("#officeLawFirmComboBox").data("kendoComboBox");
                lawFirmOfficeCtrl.unbind('dataBound');
                lawFirmOfficeCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.Division === lawfirm;
                    });
                    this.trigger("change");
                });
            }
            if (typeof addr1 !== 'undefined') {
                $scope.addOfficeListView.element.find("#officeAddr1").val(addr1).change();
            }
            if (typeof addr2 !== 'undefined') {
                $scope.addOfficeListView.element.find("#officeAddr2").val(addr2).change();
            }
            if (typeof addr3 !== 'undefined') {
                $scope.addOfficeListView.element.find("#officeAddr3").val(addr3).change();
            }
            if (typeof city !== 'undefined') {
                $scope.addOfficeListView.element.find("#officeCity").val(city).change();
            }
            if (typeof postalCode !== 'undefined') {
                $scope.addOfficeListView.element.find("#officePostalCode").val(postalCode).change();
            }
            if (typeof countryCode !== 'undefined') {
                $scope.countryOfficeCtrl.value(countryCode);
                if (typeof stateCode !== 'undefined') {
                    $scope.officeStateValue = stateCode;
                    $scope.officeSetState = true;
                }
                $scope.CountryOfficeComboBoxOnChange();
            }
            if ($("#OfficeName").val() == "") {
                $("#StatusOfficeA")[0].checked = true;
            }
            $('#AddLawFirmOfficeEmployees').prop('checked', true);
            $scope.preventSearchFromShowing = false;
        }, 100);
    }

    $scope.addEmployee = function (lawfirmId, office, $event) {
        if (typeof lawfirmId == 'undefined') {
            if (($('#DivisionComboBox').data("kendoComboBox").value() || "") != "") {
                lawfirmId = $('#DivisionComboBox').data("kendoComboBox").value();
                office = $('#OfficeComboBox').data("kendoComboBox").text();
            }
            else {
                if ($scope.isExpandedRow) {
                    lawfirmId = $scope.companyIDcurrentRow;
                    office = $scope.OfficeNameCurrentRow;
                }
            }
        }
        if ($event)
            $event.preventDefault();
        $scope.addOfficeParameters = {
            lawfirmId: lawfirmId,
            office: office
        }
        $scope.checkForOpenedListView($scope.addEmployeeMethod);
        SetFocus('employeeLawFirmComboBox', 2000, 2);
    }
    $scope.IsNewEmp = false;
    $scope.addEmployeeMethod = function (lawfirmId, office) {
        $scope.IsNewEmp = true;
        if ($scope.addOfficeParameters) {
            var lawfirmId = $scope.addOfficeParameters.lawfirmId;
            var office = $scope.addOfficeParameters.office;
        }
        $scope.ignoreDirty = false;
        $scope.isExpandedRow = false;
        $scope.openedListViewId = 'addEmployeeListView';
        $scope.ToggleActiveButtons("#addEmployeeBtn");
        $scope.preventSearchFromShowing = true;
        $scope.addEmployeeListView = $("#addEmployeeListView").data("kendoListView");

        $scope.addEmployeeListView.unbind("dataBound");
        $scope.addEmployeeListView.unbind("edit");
        $scope.addEmployeeListView.unbind("cancel");

        $scope.addEmployeeListView.bind("dataBound", $scope.addLawFirmListViewDataBound);
        $scope.addEmployeeListView.bind("edit", $scope.employeeListViewOnEdit);
        $scope.addEmployeeListView.bind("cancel", $scope.lawFirmListViewClosing);
        $scope.checkboxModel.AddAnotherEmployee = false;
        $scope.checkboxModel.AddTkRates = true;
        
        $scope.addEmployeeListView.remove($scope.addEmployeeListView.element.children().first());
        setTimeout(function () {
            $scope.addEmployeeListView.add();
            $scope.addEmployeeListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            $scope.addEmployeeListView.element.find(".k-update-button").unbind('click');
            $scope.addEmployeeListView.element.find(".k-update-button").bind('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                $scope.addEmployeeListView.dataSource.sync();
            });

            if (typeof lawfirmId !== 'undefined') {
                var emplLawFirmCtrl = $scope.addEmployeeListView.element.find("#employeeLawFirmComboBox").data("kendoComboBox");
                emplLawFirmCtrl.unbind('dataBound');
                emplLawFirmCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.DivisionID == parseInt(lawfirmId);
                    });
                    this.trigger("change");
                    $scope.addEmployeeListView.element.find("#employeeOfficeComboBox").data("kendoComboBox").dataSource.read();
                });
            }
            if (typeof office !== 'undefined') {
                var emplOfficeCtrl = $scope.addEmployeeListView.element.find("#employeeOfficeComboBox").data("kendoComboBox");
                emplOfficeCtrl.bind('dataBound');
                emplOfficeCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.Office == office;
                    });
                });
            }
            if ($('input[name="FirstName"]').val() == "") {
                $("input[name=EmpStatus][value=A]").prop('checked', true);
                $("input[name=ResetPWD][value=N]").prop('checked', true);
                $("input[name=BillingContact][value=N]").prop('checked', true);
                $("input[name=PrimaryContact][value=N]").prop('checked', true);
            }
            $scope.preventSearchFromShowing = false;
        }, 100);
    }

    $scope.cleanUpAfterAddLawfirm = function () {
        $scope.lawFirmListViewClosing();
        $scope.addOfficeListView.element.find(".edit-buttons").removeClass("edit-btns-margin");
        $scope.addLawfirmListView.remove($scope.addLawfirmListView.element.children().first());
        $scope.loadGrid();
    }

    $scope.LawfirmList = new kendo.data.DataSource({
        transport: {
            read: {
                url: lawfirmListAPI
            },
            parameterMap: function (data, type) {
                if (type === "read") {
                    return {
                        CompanyTypeCode: "D",
                        OfficeOnlyAccessInd: "N",
                        EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                        Division: null,
                        Office: null,
                        UserGroup: null,
                        FirstName: "",
                        LastName: "",
                        EmployeeNumber: "null",
                        UserId: "",
                        FirstRow: 0,
                        LastRow: 100000000,
                        SortOrder: []
                    }
                }
            }
        },
        schema: {
            data: "LawfirmInfoList",
            total: "TotalRows"
        }
    })

    $scope.lawfirmDetailCompanySourceNew = new kendo.data.DataSource({
        autoSync: false,
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                e.data.models[0].PostalCode = $('#PostalCode').val();
                e.data.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                e.data.models[0].CompanyTypeCode = "D";

                if (typeof $scope.divisionCultureCtrl.selectedIndex !== 'undefined' || $scope.divisionCultureCtrl.selectedIndex !== -1) {
                    e.data.models[0].Culture = $scope.divisionCultureCtrl.dataItem($scope.divisionCultureCtrl.selectedIndex).Culture;
                    e.data.models[0].Locale_id = $scope.divisionCultureCtrl.dataItem($scope.divisionCultureCtrl.selectedIndex).CultureID;
                }
                if (typeof $scope.divisionCurrencyCodeCtrl.selectedIndex !== 'undefined' || $scope.divisionCurrencyCodeCtrl.selectedIndex !== -1) {
                    e.data.models[0].CurrencyCode = $scope.divisionCurrencyCodeCtrl.dataItem($scope.divisionCurrencyCodeCtrl.selectedIndex).CurrencyCode;
                }
                e.data.models[0].StateId = $('#stateCtrl').val()
                e.data.models[0].PostalCode = $('#PostalCode').val();
                if (e.data.models[0].Status === "") {
                    e.data.models[0].Status = "A";
                }
                e.data.models[0].Locale_id = e.data.models[0].LocaleId == undefined ? "1" : e.data.models[0].LocaleId;
                e.data.models[0].LawLocaleId = e.data.models[0].Locale_id;

                if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                    e.data.models[0].AddressVerifiedByMelissa = true;
                }
                else {
                    e.data.models[0].AddressVerifiedByMelissa = false;
                }
                e.data.models[0].Addr1 = $("#divAddr1").val();
                e.data.models[0].Addr2 = $("#divAddr2").val();
                e.data.models[0].Addr3 = $("#Addr3").val();
                //JIRA-LSS-8954 EmailImageLoc not getting saved when new division was added.
                e.data.models[0].EmailImageLoc = $("#EmailImageLoc").val();
                $.ajax({
                    url: addLawFirmAPI,
                    data: { iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: null, Lawfirm: JSON.stringify(e.data.models[0]) },
                    dataType: "json",
                    success: function (result) {
                        if (result !== -1 && result != 2) {
                            $scope.cleanUpAfterAddLawfirm();
                            if ($scope.checkboxModel.AddAnotherLawFirm) {
                                $scope.AddAnother = true;
                                $scope.addDivision();
                            } else if ($scope.checkboxModel.AddLawFirmOffice) {
                                $scope.addOffice(e.data.models[0].Lawfirm, e.data.models[0].Addr1, e.data.models[0].Addr2, e.data.models[0].Addr3, e.data.models[0].City, e.data.models[0].PostalCode, e.data.models[0].CountryCode, e.data.models[0].StateCode);
                            }

                            var divisionComboBox = $('#DivisionComboBox').data("kendoComboBox");
                            divisionComboBox.dataSource.read();
                        }
                        else {
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg4);
                        }
                    },
                    error: function (result) {
                        var compareString = result.responseJSON.ExceptionMessage.substr(0, 41);
                        if (compareString == "Cannot insert duplicate key row in object") {
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg4);
                        }
                        $scope.cleanUpAfterAddLawfirm();
                    }
                });
            }
        },
        batch: true,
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
                                if (input.is("[name='stateCtrl']") && input.val() == "" && input[0].textContent != "No Valid States") {
                                    input.attr("data-statevalidation-msg", "Selection required");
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
                    Email: { validation: { email: true } },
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
                    Guidelinces: { type: "string" },
                    TaxID: { type: "string" },
                    CurrencyCode: { type: "string" },
                    EmailImageLoc: { type: "string" },
                    CaseMangmnt: { type: "string" },
                    LawLocaleId: { type: "string" },
                    AddressVerifiedByMelissa: { type: "string" }
                }
            }
        }
    });

    $scope.cleanUpAfterAddOffice = function () {
        $scope.lawFirmListViewClosing();
        $scope.addOfficeListView.remove($scope.addOfficeListView.element.children().first());
        $scope.loadGrid();
    }
    
    $scope.officeDetailCompanySourceNew = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                e.data.models[0].PostalCode = $('#officePostalCode').val();
                e.data.models[0].StateId = $('#officeState').val();
                e.data.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                
                var dId = $("#officeLawFirmComboBox").val();
                if ((dId || '0') == '0') {
                    $scope.OfficeLawFirmCtrl.dataItem().DivisionID;
                }
                e.data.models[0].CompanyID = dId;
                if (e.data.models[0].Status === "") {
                    e.data.models[0].Status = "A";
                }
                if (e.data.models[0].OfficeTypeCD === "") {
                    e.data.models[0].OfficeTypeCD = "D";
                }
                if (e.data.models[0].FirmtaxId === "") {
                    e.data.models[0].FirmtaxId = 0;
                }

                if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                    e.data.models[0].AddressVerifiedByMelissa = true;
                }
                else {
                    e.data.models[0].AddressVerifiedByMelissa = false;
                }

                $.ajax({
                    url: addLawFirmOfficeAPI,
                    data: { iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: null, LawfirmOffice: JSON.stringify(e.data.models[0]) },
                    dataType: "json",
                    success: function (result) {

                        if (result !== -1) {
                            $scope.cleanUpAfterAddOffice();
                            if ($scope.checkboxModel.AddAnotherOffice) {
                                $scope.addOffice();
                            } else if ($scope.checkboxModel.AddLawFirmOfficeEmployees) {
                                $scope.addEmployee(e.data.models[0].CompanyID, e.data.models[0].Office);
                            }
                        }
                        else {
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg6);
                        }
                    },
                    error: function (result) {
                        var compareString = result.responseJSON.ExceptionMessage.substr(0, 41);
                        if (compareString == "Cannot insert duplicate key row in object") {
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg6);
                        }
                        $scope.cleanUpAfterAddOffice();
                    }
                });

            }
        },
        batch: true,
        schema: {
            data: "OfficeData",
            model: {
                id: "OfficeID",
                fields: {
                    Office: { type: "string" },
                    City: { type: "string" },
                    StateId: { type: "string" },
                    StateCode: {
                        type: "string"
                    },
                    Addr1: { type: "string" },
                    Addr2: { type: "string" },
                    Addr3: { type: "string" },
                    PostalCode: { type: "string" },
                    CountryCode: { type: "string" },
                    OfficeCode: { type: "string" },
                    StatusOffice: "Status",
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
                    Tollfree: {
                        type: "string",
                        validation: {
                            tollvalidation: function (input) {
                                if (input.is("[name='Tollfree']") && input[0].value !== '') {
                                    if (input.is("[name='Tollfree']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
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
                    PrimaryContact: { type: "string" },
                    PrimaryContactId: { type: "string" },
                    BillingContact: { type: "string" },
                    BillingContactId: { type: "string" },
                    Email: { validation: { email: true } },
                    AdditionalContact: { type: "string" },
                    AdditionalContactId: { type: "string" },
                    FirmtaxId: {
                        type: "string"
                    },
                    AccountNo: { type: "string" },
                    CompanyID: { type: "string" },
                    FirmStatusCd: { type: "string" },
                    AllLFOfficesUpdate: { type: "string" },
                    OfficeID: { editable: false, nullable: true },
                    OfficeTypeCD: { type: "string" },
                    RelatedOfficeID: { type: "string" },
                    RelatedOfficeName: { type: "string" },
                    TransitRoutingNo: { type: "string" }
                }
            }
        }
    });

    $scope.cleanUpAfterAddEmployee = function () {
        $scope.lawFirmListViewClosing();
        $scope.addEmployeeListView.remove($scope.addEmployeeListView.element.children().first());
        $scope.loadGrid();
    }
    
    $scope.employeeDetailCompanySourceNew = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                var validator = $("#addEmployeeListView").kendoValidator({
                    rules: {
                        lawFirmvalidation: function (input) {
                            if (input.is("[name='employeeLawFirmComboBox']") && input[0].value === "") {
                                return false;
                            }
                            return true;
                        },
                        officevalidation: function (input) {
                            if ((input.is("[name='employeeOfficeComboBox']") && input[0].value === '') || (input.is("[name='employeeOfficeComboBox']") && input[0].value === '0')) {
                                return false;
                            }
                            return true;
                        },
                        firstnamevalidation: function (input) {
                            if (input.is("[name='FirstName']") && input[0].value === '') {
                                return false;
                            }
                            return true;
                        },
                        lastnamevalidation: function (input) {
                            if (input.is("[name='LastName']") && input[0].value === '') {
                                return false;
                            }
                            return true;
                        },
                        usergroupvalidation: function (input) {
                            if (input.is("[name='UserGroupCode']") && input[0].value === '') {
                                return false;
                            }
                            return true;
                        },
                        categorycodevalidation: function (input) {
                            if (input.is("[name='categoryCode']") && input[0].value === '') {
                                return false;
                            }
                            return true;
                        },
                        Divisionvalidation: function (input) {
                            if ((input.is("[name='Division']"))) {
                                if ((input.is("[name='Division']") && input[0].value === '') || (input.is("[name='Division']") && input[0].value === '0')) {
                                    return false;
                                }
                            }
                            return true;
                        },
                        timekeepervalidation: function (input) {
                            if (input.is("[name='TimekeeperInit']") && input[0].value === "") {
                                return false;
                            }
                            return true;
                        },
                        culturevalidation: function (input) {
                            if (input.is("[name='culture']") && input[0].value === "") {
                                return false;
                            }
                            return true;
                        },
                        Titlevalidation: function (input) {
                            if (input.is("[name='Title']") && input[0].value === "" && $scope.IsProgressive == 'Y') {
                                return false;
                            }
                            return true;
                        },
                        phonevalidation: function (input) {
                            if (input.is("[name='Phone']") && input[0].value !== '') {
                                if (input.is("[name='Phone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                    return false;
                                }
                            }
                            return true;
                        },
                        cellphonevalidation: function (input) {
                            if (input.is("[name='CellPhone']") && input[0].value !== '') {
                                if (input.is("[name='CellPhone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                    return false;
                                }
                            }
                            return true;
                        },
                        tollvalidation: function (input) {
                            if (input.is("[name='Tollfree']") && input[0].value !== '') {
                                if (input.is("[name='Tollfree']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                    return false;
                                }
                            }
                            return true;
                        },
                        faxvalidation: function (input) {
                            if (input.is("[name='Fax']") && input[0].value !== '') {
                                if (input.is("[name='Fax']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                    return false;
                                }
                            }
                            return true;
                        },
                        emailvalidation: function (input) {
                            if (input.is("[name='Email']") && input[0].value !== '') {
                                var emailsArray = input[0].value.split(";");
                                for (var i = 0; i < emailsArray.length; i++) {
                                    if (input.is("[name='Email']") && !commonLssService.isValidEmailAddress(emailsArray[i])) {
                                        return false;
                                    }
                                }
                            }
                            return true;

                        }

                    },
                    messages: {
                        Divisionvalidation: "Selection required"
                    }
                }).data("kendoValidator");

                if (validator.validate()) {
                    e.data.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                    e.data.models[0].CompanyID = $scope.EmployeeLawFirmCtrl.dataItem().DivisionID;
                    e.data.models[0].OfficeID = $scope.EmployeeOfficeCtrl.dataItem().OfficeID;
                    e.data.models[0].EmpManagerID = $('#EmpManagerID').val();
                    var groupCombo = $("#UserGroupCode").data("kendoComboBox");
                    e.data.models[0].UserGroupCode = groupCombo.dataItem(groupCombo.select()).UserGroupID;
                    e.data.models[0].LocaleId = e.data.models[0].LocaleId == "" ? "1" : e.data.models[0].LocaleId;
                    if (e.data.models[0].EmpStatus === "") {
                        e.data.models[0].EmpStatus = "A";
                    }
                    e.data.models[0].LoginStatusCode = $('#LoginStatusCode').data("kendoComboBox").value();
                    e.data.models[0].UserID = $('#UserID').val();
                    $.ajax({
                        url: addLawFirmEmployeeAPI,
                        data: { iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: null, LawfirmEmployee: JSON.stringify(e.data.models[0]) },
                        dataType: "json",
                        success: function (result) {
                            $scope.isAutocompleteSearching = false;
                            if (result !== "-1" && result !== "-2" && result !== "-3" && result !== "-4") {
                                if ($scope.checkboxModel.AddAnotherEmployee) {
                                    $scope.ignoreDirty = true;
                                    $scope.addEmployee();
                                } else {
                                    $scope.cleanUpAfterAddEmployee();
                                    if ($scope.checkboxModel.AddTkRates) {
                                        $scope.addRate(e.data.models[0].LawFirm, e.data.models[0].Office, e.data.models[0].LastName + ', ' + e.data.models[0].FirstName + ' ' + e.data.models[0].MidInitial);
                                    }
                                }
                            }
                            if (result === "-3") {
                                showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.DuplicateUserIdMsg);
                            }
                            else if (result === "-1") {
                                showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.LawfirmEmployeeNameAlreadyExistsMsg);
                            }
                            else if (result === "-2") {
                                showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.LawfimrEmployeeCodeAlreadyExistsMsg);
                            }
                            else if (result === "-4") {
                                showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg3);
                            }

                        },
                        error: function (result) {
                            var compareString = result.responseJSON.ExceptionMessage.substr(0, 41);
                            if (result.responseJSON.ExceptionMessage.indexOf("UK1_EMPLOYEES") > -1) {
                                showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg7);
                            }
                            else if (compareString == "Cannot insert duplicate key row in object") {
                                showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg3);
                            }
                            $scope.cleanUpAfterAddEmployee();
                        }
                    });
                }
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
                        type: "string"
                    },
                    CellPhone: {
                        type: "string"
                    },
                    Fax: {
                        type: "string"
                    },
                    CatgCode: { type: "string" },
                    CatgCodeDesc: { type: "string" },
                    PrimaryContact: { type: "string" },
                    Email: {
                        type: "string",
                        validation: {
                            emailvalidation: function (input) {
                                if (input.is("[name='Email']") && input[0].value !== '') {
                                    var emailsArray = input[0].value.split(";");
                                    for (var i = 0; i < emailsArray.length; i++) {
                                        if (input.is("[name='Email']") && !commonLssService.isValidEmailAddress(emailsArray[i])) {
                                            return false;
                                        }
                                    }
                                }
                                return true;
                            }
                        }
                    },
                    Culture: { type: "string" },
                    BillingContact: { type: "string" },
                    CompanyID: { type: "string" },
                    EmpCode: { type: "string" },
                    EmployeeID: { editable: false, nullable: true },
                    EmpManagerID: { type: "string" },
                    EmpManagerDesc: { type: "string" },
                    OfficeID: { type: "string" },
                    LoginStatusCode: { type: "string" },
                    UserIDBO: { type: "string" },
                    PasswordBO: { type: "string" },
                    LocaleId: { type: "string" },
                    ResetPWD: { type: "string" }
                }
            }
        }
    });

    $scope.approvalIndicatorClick = function (e) {
        if ($scope.AppIndOnChange) {
            $scope.approvalIndicatorChange();
        }
    }
    $scope.approvalIndicatorChange = function (e) {
        $scope.AppIndOnChange = false;
        if ($("#ApprovalIndicatorY")[0].checked)
            $scope.TKApprovalIndicator = 'Y';
        else if ($("#ApprovalIndicatorN")[0].checked)
            $scope.TKApprovalIndicator = 'N';
        else if ($("#ApprovalIndicatorD")[0].checked)
            $scope.TKApprovalIndicator = 'D';

        if ($scope.TKApprovalIndicator == "D") {
            $scope.textAreaTextLenght = 0;
            lssAPIFactory.lssAPIConnect('GET', getDeclineNotesDefaultCommentsAPI,
                { iEnvId: localStorageService.get("userProfileData").EnvId, })
                .success(function (result) {
                    $scope.DeclineNotes = result;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                });
            //$scope.$apply();
            var addDeclineNotes = $('#AddDeclineNotes');
            var declineNotesTextArea = addDeclineNotes.find('#DeclineNotesTextArea');
            declineNotesTextArea[0].value = "";
            addDeclineNotes.modal('show');
        }
    }

    $scope.StateOfficeComboBoxOnSelect = function (e) {
        $scope.OfficeDetailDataSource.at(0).StateCode = this.dataItem(e.item.index()).StateCd;
        $scope.OfficeDetailDataSource.at(0).StateId = this.dataItem(e.item.index()).StateId;
        $scope.OfficeDetailDataSource.at(0).dirty = true;
    }

    $scope.CountryOfficeComboBoxOnSelect = function (e) {
        $scope.OfficeDetailDataSource.at(0).StateCode = "";
        $scope.OfficeDetailDataSource.at(0).StateId = "";
    }

    $scope.CountryOfficeComboBoxOnChange = function (e) {
        if (typeof $scope.countryOfficeCtrl.selectedIndex === 'undefined' || $scope.countryOfficeCtrl.selectedIndex === -1 || $scope.countryOfficeCtrl.value() === "") {
            $scope.countryOfficeCtrl.value("");
            $scope.stateOfficeCtrl.setDataSource([]);
        }
        else {
            if ($scope.OfficeDetailDataSource.at(0).CountryCode !== $scope.countryOfficeCtrl.value()) {
                $scope.OfficeDetailDataSource.at(0).CountryCode = $scope.countryOfficeCtrl.value();
                $scope.OfficeDetailDataSource.at(0).dirty = true;
            }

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

    $scope.loadGrid = function () {
        $scope.ToggleActiveButtons();
        $scope.isNewSearch = true;
        $scope.showGrid = true;
        $scope.showMessage = false;
        $scope.showNewLawFirm = false;
        $scope.showNewOffice = false;
        $scope.showNewEmployee = false;
        $scope.expandedRow = null;
        localStorageService.add("cDirty", 'false');
        var sort = $scope.theGrid.dataSource.sort();
        if (sort) {
            $scope.theGrid.dataSource.sort(null);
        } else {
            $scope.theGrid.dataSource.page(1);
        }
        $scope.currentOfficeID = null;
        $scope.currentEmployeeID = null;
        commonLssService.SetColumnOrderFromCriteria('theGrid');
    };

    $scope.clearFilter = function () {
        var offDataSource = new kendo.data.DataSource({
            data: []
        });

        $('#DivisionComboBox').data("kendoComboBox").unbind("change");
        $('#DivisionComboBox').data("kendoComboBox").bind("change", $scope.DivisionComboBoxOnChange);
        $('#DivisionComboBox').data("kendoComboBox").select(0);
        $scope.DivisionComboBoxOnChange();
        $('#subgroupComboBox').data("kendoComboBox").select(0);
        $("#firstname").val("");
        $("#lastname").val("");
        $("#userid").val("");
        $("#employeeCd").val("");
        $('#empStatusComboBox').data("kendoComboBox").value("");
    }

    $scope.takeGridData = function () {
        var lawFirm = $('#DivisionComboBox').data("kendoComboBox").value();
        var office = $('#OfficeComboBox').data("kendoComboBox").value();
        var userGroup = $('#subgroupComboBox').data("kendoComboBox").value();
        if (typeof lawFirm === 'undefined' || lawFirm === '' || lawFirm === '0')
            lawFirm = 'null';
        if (typeof office === 'undefined' || office === '' || office === '0' || office === "Must Select Division First")
            office = 'null';
        if (typeof userGroup === 'undefined' || userGroup === '' || userGroup === 'All')
            userGroup = 'null';

        return {
            CompanyTypeCode: "D",
            OfficeOnlyAccessInd: "N",
            EmployeeId: localStorageService.get("userProfileData").EmployeeId,
            Division: EscapeSpecialChars(lawFirm),
            Office: EscapeSpecialChars(office),
            UserGroup: userGroup,
            FirstName: EscapeSpecialChars($("#firstname").val().trim()),
            LastName: EscapeSpecialChars($("#lastname").val().trim()),
            EmployeeNumber: EscapeSpecialChars($("#employeeCd").val().trim()),
            UserId: EscapeSpecialChars($("#userid").val()),
            FirstRow: 0,
            LastRow: 100,
            SortOrder: gridsortColumn,
            EmpStatus: $('#empStatusComboBox').data("kendoComboBox").value()
        };
    }

    $scope.listViewTemplateDivision = $("#templateDivision").html();
    $scope.listViewEditTemplateDivision = $("#editTemplateDivision").html();

    $scope.listViewTemplateOffice = $("#templateOffice").html();
    $scope.listViewEditTemplateOffice = $("#editTemplateOffice").html();

    $scope.listViewTemplateEmployee = $("#templateEmployee").html();
    $scope.listViewEditTemplateEmployee = $("#editTemplateEmployee").html();

    $scope.sourcePayType = new kendo.data.DataSource({
        data: localStorageService.get("commondata").PayType
    });

    $scope.sourceCountry = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Country,
        sort: { field: "Country", dir: "asc" }
    });

    $scope.sourceCulture = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Culture
    });

    $scope.sourceMHRating = new kendo.data.DataSource({
        data: localStorageService.get("commondata").MHRating
    });

    $scope.sourceLawfirmType = new kendo.data.DataSource({
        data: localStorageService.get("commondata").LawfirmType
    });
    
    //Datasources used for comboBoxes in the Filter div
    $scope.SearchDivisionDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: divisionAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        empId: localStorageService.get("userProfileData").EmployeeId
                    },
                    dataType: "json",
                    success: function (result) {
                        if ($scope.showNewRate || $scope.inEditMode) {
                            result.unshift({ "DivisionID": "0", "Division": "Selection Required" });
                        }
                        else {
                            if (!$scope.isArchDivAdmin)
                                result.unshift({ "DivisionID": "0", "Division": "All" });
                        }
                        options.success(result);
                        $('#DivisionComboBox').data("kendoComboBox").list.width("auto");
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    
    $scope.addLawFirmDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: divisionAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        empId: localStorageService.get("userProfileData").EmployeeId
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
        }
    };

    $scope.SearchUserGroupDataSource = {
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', usergrpAPI,
                    {
                        EnvId: localStorageService.get("userProfileData").EnvId,
                        CompanyCode: "D"
                    })
                    .success(function (result) {
                        result.unshift({ "UserGroupID": "All" });
                        options.success(result);
                    });
            }
        },
        schema: {
            model: {
                id: "UserGroupID",
                fields: {
                    UserGroupID: { type: "string" },
                    UserGroup: { type: "string" }
                }
            }
        }
    };

    $scope.SearchUserGroupDataBound = function (e) {
        var searchUserGroupCtrl = $("#subgroupComboBox").data("kendoComboBox");
        searchUserGroupCtrl.select(0);
    }

    $scope.SearchEmpStatusDataSource = {
        transport: {
            read: function (options) {
                var result = [{ EmpStatusID: 'A', EmpStatus: 'Active' }, { EmpStatusID: 'I', EmpStatus: 'Inactive' }];
                options.success(result);
            }
        },
        schema: {
            model: {
                id: "EmpStatusID",
                fields: {
                    EmpStatusID: {
                        type: "string"
                    },
                    EmpStatus: {
                        type: "string"
                    }
                }
            }
        }
    };

    $scope.SearchEmpStatusDataBound = function (e) {
    }

    $scope.officeLawFirmComboBoxChange = function (e) {
        if (typeof $scope.OfficeLawFirmCtrl.selectedIndex === 'undefined' || $scope.OfficeLawFirmCtrl.selectedIndex === -1 || $scope.OfficeLawFirmCtrl.value() === "") {
            if (!$scope.showNewOffice) {
                $scope.OfficeLawFirmCtrl.selectedIndex = -1;
                $scope.OfficeLawFirmCtrl.value("");

                $("#officeAddr1").val("").change();
                $("#officeAddr2").val("").change();
                $("#officeAddr3").val("").change();
                $("#officeCity").val("").change();
                $("#officePostalCode").val("").change();
                $scope.countryOfficeCtrl.value("");
                $scope.officeStateValue = "";
                $scope.officeSetState = true;
                $scope.CountryOfficeComboBoxOnChange();
            }
        }
        else {
            var companyId = this.dataItem().DivisionID;
            if (typeof companyId !== 'undefined' && companyId !== "0") {
                var sourceAddrData = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: lawFirmAddressDataAPI,
                            data: {
                                sEnvId: localStorageService.get("userProfileData").EnvId,
                                iCompanyID: companyId,
                                sCompanyName: ""
                            }
                        }
                    }
                });
                
                //var contactDataSourceChanging = false;
                sourceAddrData.unbind('requestEnd');
                sourceAddrData.bind('requestEnd', function (e) {
                    $("#officeAddr1").val(e.response.Address1).change();
                    $("#officeAddr2").val(e.response.Address2).change();
                    $("#officeAddr3").val(e.response.Address3).change();
                    $("#officeCity").val(e.response.City).change();
                    $("#officePostalCode").val(e.response.PostalCode).change();
                    $scope.countryOfficeCtrl.value(e.response.CountryCode);
                    $scope.officeStateValue = e.response.StateCode;
                    $scope.officeSetState = true;
                    $scope.CountryOfficeComboBoxOnChange();
                });

                sourceAddrData.read();
            }
        }
    }

    $scope.EmployeeLawFirmComboBoxChange = function (e) {
        if (typeof $scope.EmployeeLawFirmCtrl.selectedIndex === 'undefined' || $scope.EmployeeLawFirmCtrl.selectedIndex === -1 || $scope.EmployeeLawFirmCtrl.value() === "") {
            $scope.EmployeeLawFirmCtrl.selectedIndex = -1;
            $scope.EmployeeLawFirmCtrl.value("");

            $scope.EmployeeOfficeCtrl.setDataSource();
            $scope.EmployeeOfficeCtrl.dataSource.add({
                Office: "Must Select Division First", OfficeID: "0"
            });
            $scope.EmployeeOfficeCtrl.select(0);
        }
        else {
            var companyID = $('#employeeLawFirmComboBox').data("kendoComboBox").value();
            if (companyID == 0) {
                $scope.EmployeeOfficeCtrl.setDataSource();
                $scope.EmployeeOfficeCtrl.dataSource.add({
                    Office: "Must Select Division First", OfficeID: "0"
                });
                $scope.EmployeeOfficeCtrl.select(0);
            }
            else {
                var dataSource = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: localStorageService.get("userProfileData").EnvId,
                                DivID: companyID || "0",
                                EmpCode: localStorageService.get("userProfileData").EmployeeId
                            }
                        }
                    }
                });

                $scope.EmployeeOfficeCtrl.setDataSource(dataSource);
                $scope.EmployeeOfficeCtrl.input.attr("placeholder", "No Selection");
                $scope.EmployeeOfficeCtrl.value("");
            }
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

    $scope.EmployeeValidator = $("#addEmployeeListView").kendoValidator({
        rules: {
            selectionRequired: function (input) {
                if (
                    input.is("[name='employeeLawFirmComboBox']") == true
                    || input.is("[name='employeeOfficeComboBox']") == true
                ) {
                    if (input[0].value === "")
                        return false;
                }
                return true;
            },
            cellphonevalidation: function (input) {
                if (input.is("[name='CellPhone']") && input[0].value !== '') {
                    if (input.is("[name='CellPhone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                        return false;
                    }
                }
                return true;
            },
            phonevalidation: function (input) {
                if (input.is("[name='Phone']") && input[0].value !== '') {
                    if (input.is("[name='Phone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                        return false;
                    }
                }
                return true;
            },
            faxvalidation: function (input) {
                if (input.is("[name='Fax']") && input[0].value !== '') {
                    if (input.is("[name='Fax']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                        return false;
                    }
                }
                return true;
            },
            emailvalidation: function (input) {
                if (input.is("[name='Email']") && input[0].value !== '') {
                    var emailsArray = input[0].value.split(";");
                    for (var i = 0; i < emailsArray.length; i++) {
                        if (input.is("[name='Email']") && !commonLssService.isValidEmailAddress(emailsArray[i])) {
                            return false;
                        }
                    }
                }
                return true;
            }
        },
        messages: {
            selectionRequired: "Selection required",
        }
    }).data("kendoValidator");


    $scope.rateLawFirmComboBoxChange = function (e) {
        $('#TimekeeperName').val("");
        $('#TimekeeperInitials').val("");
        var companyID = $('#rateLawFirmComboBox').data("kendoComboBox").value();
        if (companyID == 0) {
            $scope.rateOfficeCtrl.setDataSource();
            $scope.rateOfficeCtrl.dataSource.add({
                Office: "Must Select Division First", OfficeID: "0"
            });
            $scope.rateOfficeCtrl.select(0);
            $scope.rateOfficeCtrl.trigger("change");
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
                                result.unshift({ "OfficeID": "0", "Office": "No Selection" });
                                options.success(result);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
            });
            $scope.rateOfficeCtrl.setDataSource(dataSource);
            dataSource.read();

            $scope.rateOfficeCtrl.input.attr("placeholder", "No Selection");
            $scope.rateOfficeCtrl.value("");

            $scope.rateEmployeeCtrl.setDataSource();
            $scope.rateEmployeeCtrl.input.attr("placeholder", "Must Select Division First");
            $scope.rateEmployeeCtrl.value("");
        }
    }

    $scope.rateTKCatCodeComboBoxChange = function (e) {
        $scope.rateDetailCompanySourceNew.at(0).TimekeeperCategoryCode = this.dataItem(e.item.index()).TimekeeperCategoryCode;
        $scope.rateDetailCompanySourceNew.at(0).dirty = true;
    }

    $scope.rateDivisionComboBoxChange = function (e) {
        var divisionID = $('#rateDivision').data("kendoComboBox").value();
        if (divisionID == 0) {
            $scope.rateDivisionOfficeCtrl.setDataSource();
        }
        else {
            var dataSource = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: lawfirmDivisionOfficeAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            iDivisionId: divisionID,
                            iEmpId: localStorageService.get("userProfileData").EmployeeId
                        }
                    }
                }
            });
            $scope.rateDivisionOfficeCtrl.setDataSource(dataSource);
            $scope.rateDivisionOfficeCtrl.refresh();
            $scope.rateDivisionOfficeCtrl.input.attr("placeholder", "No Selection");
            $scope.rateDivisionOfficeCtrl.dataSource.insert(0, {
                OfficeName: "All", OfficeID: "0"
            });
            $scope.rateDivisionOfficeCtrl.select(0);
        }
    }

    $scope.rateOfficeComboBoxChange = function (e) {
        $('#TimekeeperName').val("");
        $('#TimekeeperInitials').val("");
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
            $scope.rateEmployeeCtrl.select(0);
        }
    }

    $scope.rateEmployeeComboBoxSelect = function (e) {
        $('#TimekeeperInitials').val(this.dataItem(e.item.index()).EmployeeCD);
        $('#TimekeeperName').val(this.dataItem(e.item.index()).EmployeeName);
    }

    $scope.OfficeComboBoxDataBound = function () {
        if ($scope.PreviousSelectedOffice) {
            var searchValue = $scope.PreviousSelectedOffice;
            $scope.PreviousSelectedOffice = null;
            $('#OfficeComboBox').data("kendoComboBox").select(function (dataItem) {
                return dataItem.OfficeID === searchValue;
            });
            setTimeout(function () { $scope.loadGrid(); });
        }

    }

    $scope.DivisionComboBoxDataBound = function () {
        if ($scope.PreviousSelectedDivision) {
            var searchValue = parseInt($scope.PreviousSelectedDivision);
            $scope.PreviousSelectedDivision = null;
            $('#DivisionComboBox').data("kendoComboBox").select(function (dataItem) {
                return dataItem.DivisionID === searchValue;
            });
            if ($scope.PreviousSelectedOffice) {
                $('#OfficeComboBox').data("kendoComboBox").dataSource.read();
            }
            else {
                setTimeout(function () { $scope.loadGrid(); });
            }
        }
        if ($scope.isArchDivAdmin)
            $('#DivisionComboBox').data("kendoComboBox").value(localStorageService.get(lsUsrPData).CompanyId);
    }

    $scope.DivisionComboBoxOnChange = function () {
        var divisionComboBox = $('#DivisionComboBox').data("kendoComboBox");
        var companyID = divisionComboBox.value();
        if (companyID == '') {
            divisionComboBox.unbind("dataBound");
            divisionComboBox.bind("dataBound", $scope.divisionCtrlDataBound);
            divisionComboBox.trigger("dataBound");
        } else if (companyID == 0) {
            $('#OfficeComboBox').data("kendoComboBox").setDataSource();
            $('#OfficeComboBox').data("kendoComboBox").dataSource.add({
                Office: "Must Select Division First", OfficeID: "0"
            });
            $('#OfficeComboBox').data("kendoComboBox").select(0);
            $('#OfficeComboBox').data("kendoComboBox").list.width("auto");
        }
        else {
            var dataSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: localStorageService.get("userProfileData").EnvId,
                                DivID: companyID || "0",
                                EmpCode: localStorageService.get("userProfileData").EmployeeId
                            },
                            dataType: "json",
                            success: function (result) {
                                result.unshift({ "OfficeID": "0", "Office": "No Selection" });
                                options.success(result);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
            });

            $('#OfficeComboBox').data("kendoComboBox").setDataSource(dataSource);
            $('#OfficeComboBox').data("kendoComboBox").input.attr("placeholder", "No Selection");
            $('#OfficeComboBox').data("kendoComboBox").value("");
            $('#DivisionComboBox').data("kendoComboBox").list.width("auto");
        }
    }

    $scope.EmployeeDivisionComboBoxOnChange = function (e) {
        var companyID = $scope.divisionIDCtrl.value();
        if (companyID == '') {
            $scope.divisionIDCtrl.unbind("dataBound");
            $scope.divisionIDCtrl.bind("dataBound", $scope.divisionCtrlDataBound);
            $scope.divisionIDCtrl.trigger("dataBound");
        }
        
        var dataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmOfficeAPI,
                        data: {
                            EnvID: localStorageService.get("userProfileData").EnvId,
                            DivID: companyID || "0",
                            EmpCode: localStorageService.get("userProfileData").EmployeeId
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({ "OfficeID": "0", "Office": "No Selection" });
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });
        $scope.officeIDCtrl.setDataSource(dataSource);
        $scope.officeIDCtrl.refresh();
        $scope.officeIDCtrl.input.attr("placeholder", "No Selection");
        $scope.officeIDCtrl.value("");
        //}
    }

    textAreaKeyUp = function (event) {
        $scope.textAreaTextLenght = event.target.textLength;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    AddComment = function (event) {
        var id = event.currentTarget.id.substring(7);
        var result = $.grep($scope.DeclineNotes, function (e) { return e.CommentId == id; });
        var declineNotesTextArea = $("#DeclineNotesTextArea");
        if (declineNotesTextArea[0].textLength < 2000) {
            var diff = 2000 - declineNotesTextArea[0].textLength;
            declineNotesTextArea[0].value += result[0].Comment.substring(0, diff);
            declineNotesTextArea.trigger('keyup');
        }
    }

    CancelAddComment = function () {
        $scope.TKApprovalIndicator = 'N';
        $("#ApprovalIndicatorN").prop('checked', true);
        $("#ApprovalIndicatorD").prop('checked', false);
        $scope.AppIndOnChange = true;
    }

    SaveAddComment = function () {
        var addDeclineNotes = $('#AddDeclineNotes');
        $scope.declineNotesTextArea = addDeclineNotes.find('#DeclineNotesTextArea').val();
    }

    $(window).resize(function (event) {

    });

    angular.element(document).ready(function () {
        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        var searchFormId = Ids.split(',')[0].split("|");

        if (Ids !== "Division" && searchFormId.length > 0) {
            $("#employeeCd").val(searchFormId[0]);
            $("#userid").val(searchFormId[1]);
            setTimeout(function () { $('#submitButton').trigger('click'); });
        }

        var envData = getCurrentEnvData();
        $scope.domain = "@" + envData.DefaultEmailDomain;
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

}]);
