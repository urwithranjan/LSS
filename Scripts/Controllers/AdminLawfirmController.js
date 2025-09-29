lssMvcApp.controllerProvider.register("LawfirmCtrl", ['$scope', '$compile', 'commonLssService', 'lssAPIFactory', '$filter', '$http', function ($scope, $compile, commonLssService, lssAPIFactory, $filter, $http) {
    updateTokens();
    $scope.flag = 1;
    $scope.IsLawFirmTypeEnabled = true;
    $scope.IsStatusEnabled = false;
    commonLssService.setTitle("Law Firm");
    commonLssService.updateFieldSettingsWithMatterInfo('', '');
    $scope.DisplayDiversity = false;
    $scope.IsYearsOfExperienceInd = false;
    $scope.LfId = 0;
    var PracticeID;
    $scope.isTaxReq = false;
    $scope.isBarAdmittanceInd = false;
    $scope.IsYearsOfExperienceInd = false;
    $scope.ShowBankInformation = false;
    $scope.IsBarAdmittanceDate = false;
    $scope.IsYearsOfExperience = false;
    $scope.showLFByDiv = false;
    $scope.isShowLFByDiv = false;
    $scope.showLFByTK = false;   //LSS-14771
    $scope.varADLS_LFValidMsg = "";
    $scope.ISLoginDetails = false;
    var profileData = localStorageService.get("userProfileData");
    if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
        $scope.IsStatusEnabled = true;
    }
    $scope.getBankRelatedInfoShowInd = function () {
        $.ajax({
            url: getMaintenanceProcessOptsAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                userGrpId: localStorageService.get("userProfileData").UserGroupId,
                sPageLoc: "Lawfirm.html"
            },
            async: false,
            success: function (result) {
                var checkedBoxesData;
                checkedBoxesData = $filter('filter')(result.Table, {
                    'function_key': 'BANK_ACCNT_TRANSIT_RTNG_NO'

                });
                if (checkedBoxesData.length > 0)
                    $scope.ShowBankInformation = true;

                var checkedBoxesData1;
                checkedBoxesData1 = $filter('filter')(result.Table, {
                    'function_key': 'LF_BYDIV'
                });
                if (checkedBoxesData1.length > 0)
                    $scope.showLFByDiv = true;

                var checkedBoxesData2;
                checkedBoxesData2 = $filter('filter')(result.Table, {
                    'function_key': 'LF_AddTK'
                });
                if (checkedBoxesData2.length > 0)
                    $scope.showLFByTK = true;              //LSS-14771
            },
            error: function (result) {
            }
        });
    }();

    
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    if (systemParentCoOptions[0].TAXIDREQIND == "Y") $scope.isTaxReq = true;
    if (systemParentCoOptions[0].BarAdmittanceDateInd == "Y") $scope.isBarAdmittanceInd = true;
    if (systemParentCoOptions[0].YearsOfExperienceInd == "Y") $scope.IsYearsOfExperienceInd = true;
    $scope.DisplayDiversity = systemParentCoOptions[0].DISPLAYDIVERSITYFIELDIND == "Y" ? true : false;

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

    $scope.RMXFirmInd = false;
    $.ajax({
        url: IsLawFirmAddDisabledAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.RMXFirmInd = result;
            if ($scope.RMXFirmInd) {
                $("#addLawfirmBtn").css('opacity', '.5');
                $("#addOfficeBtn").css('opacity', '.5');
            }
        },
        error: function (result) {
        }
    });

    $scope.isLOBRequired = false;
    if ($scope.ParentCompanyName.toUpperCase() === "AIG ZEUS") {
        $scope.isLOBRequired = true;
    }
    $scope.isdiversityforEmployeeNotRequired = false;
    if ($scope.ParentCompanyName.toUpperCase().indexOf("INTACT") >= 0) {
        $scope.isdiversityforEmployeeNotRequired = true;
    }

    //manika
    //Start -- Melissa address auto complete added by Manika on 5 Feb 2019
    var addressDialog = $("#addressDialog");
    addressDialog.hide();
    $scope.melissaAddressCount = 0;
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
            controlObj.Address3 = $('#Addr3');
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
        controlObj.addressDialog = addressDialog;
        controlObj.AddressVerifiedByMelissa = $("#hdnAddressVerifiedByMelissa");
        controlObj.MelissaOriginalAddress = $("#hdnMelissaOriginalAddress");
        controlObj.pageId = $("#ADLS");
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

    //manika
    $scope.EnableVerAddressBtn = function (formType) {

        var editedAddress = "";
        if (formType === 'LAWFIRM') {
            editedAddress = $("#LFAddr1").val() + $("#LFAddr2").val() + $("#Addr3").val() + $("#LFCity").val() + $('#stateCtrl').data('kendoComboBox').value() + $('#country').data('kendoComboBox').text() + $("#PostalCode").val();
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
            $scope.LawFirmComboBoxOnChange();
        }

        if ($scope.PreviousSelectedLawfirm) {
            var searchValue = parseInt($scope.PreviousSelectedLawfirm);
            $scope.PreviousSelectedLawfirm = null;
            $('#LawFirmComboBox').data("kendoComboBox").select(function (dataItem) {
                return dataItem.LawFirmID === searchValue;
            });
            if ($scope.PreviousSelectedOffice) {
                $('#OfficeComboBox').data("kendoComboBox").dataSource.read();
            }
            else {
                setTimeout(function () {
                    $scope.loadGrid();
                });
            }
        }

    }
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmLawfirm) != 'undefined')
            confirmLeavePage(event, $scope.frmLawfirm.$dirty, commonLssService.getTarget())
    });
    //SetFocus('LawFirmComboBox', 2000, 2);
    $scope.OfficeTollLbl = true;
    $scope.OfficevendorId = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsTK = commonLssService.getCurrentLabels();
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("AdminLawfirm");
    $scope.currentCompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.currentUserGroupCode = localStorageService.get("userProfileData").UserGroupCode;
    $scope.screenConfig = localStorageService.get("screenConfigInfo").ScreenInfo[LawfirmMaintenanceConfig];
    $scope.isArchDivAdmin = $scope.currentUserGroupCode.toUpperCase() == 'DIVISION ADMIN';
    $scope.showOffice = $scope.screenConfig.ConfigDetails[0].Visible;
    $scope.showEmployee = $scope.screenConfig.ConfigDetails[1].Visible;
    $scope.showRate = $scope.screenConfig.ConfigDetails[2].Visible;
    $scope.showLawfirm = ($scope.currentCompanyTypeCode === 'D'); //$scope.screenConfig.ConfigDetails[3].Visible;
    $scope.disableLawfirm = ($scope.currentCompanyTypeCode === 'L');
    if ($scope.disableLawfirm) {
        $scope.disableclass = "k-state-disabled";
    }
    $scope.disableEmployeeStatus = false;
    $scope.disableAddRateButton = false;
    $scope.showGrid = false;
    $scope.showLOBGrid = true;
    $scope.showLFDocsGrid = true;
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
    //  var panelBar = $("#panelbar").kendoPanelBar().data("kendoPanelBar");
    $scope.currentLawfirm = null;
    $scope.selectLawfirm = null;
    $scope.currentLawfirmID = 0;
    var gridsortColumn;
    var searchCompanyID;
    $scope.timekeeperInitialsSize = 20;
    $scope.LawFirmNmae = "";
    $scope.ISLoginDetails = false;
    if (($scope.ParentCompanyName.toUpperCase().indexOf("MCIC") >= 0) && (($scope.currentCompanyTypeCode != 'D') || ($scope.currentUserGroupCode != 'ADMINISTRATOR'))) {
        $scope.ISLoginDetails = true;
    }
    $scope.addLawFirmDataSource = {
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
                        options.success(result);
                        $('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
                        $('#LawFirmComboBox').data("kendoComboBox").bind('change', $scope.LawFirmComboBoxOnChange);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };




    $scope.SearchPanelLawFirmDataSource = {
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
                        options.success(result);
                        $('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
                        $('#LawFirmComboBox').data("kendoComboBox").bind('change', $scope.LawFirmComboBoxOnChange);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.GetsystemParentOptionFiled = function () {
        $.ajax({
            url: SystemParentOptionFiledAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId
            },
            dataType: "json",
            success: function (result) {
                if (result == 'N') {
                    $scope.OfficeTollLbl = false;
                    $scope.OfficevendorId = true;
                    $scope.LabelsTK.VendorId = "Vendor Id:";
                }
            }
        });
    }
    $scope.GetsystemParentOptionFiled();
    $scope.LawFirmComboBoxOnChange = function () {
        var LawfirmComboBox = $('#LawFirmComboBox').data("kendoComboBox");
        var companyID = LawfirmComboBox.value();

        if (companyID == 0) {
            $('#OfficeComboBox').data("kendoComboBox").setDataSource();
            $('#OfficeComboBox').data("kendoComboBox").dataSource.add({
                Office: "Must Select Law Firm First", OfficeID: "0"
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
                                result.unshift({
                                    "OfficeID": "0", "Office": "No Selection"
                                });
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
            // $('#OfficeComboBox').data("kendoComboBox").refresh();
            $('#OfficeComboBox').data("kendoComboBox").input.attr("placeholder", "No Selection");
            $('#OfficeComboBox').data("kendoComboBox").value("0");
        }

    }


    $.ajax({
        url: commonGetTKInitialsLenghtAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId
        },
        dataType: "json",
        success: function (result) {
            $scope.timekeeperInitialsSize = result;
        }
    });
    $scope.checkboxModel = {
        AddAnotherLawFirm: false,
        AddLawFirmOffice: true,
        AddAnotherOffice: true,
        AddLawFirmOfficeEmployees: false,
        AddAnotherEmployee: false,
        AddTkRates: true
    };

    var ds; var checkInputs = function (elements) {
        elements.each(function () {
            var element = $(this);
            var input = element.children("input");

            input.prop("checked", element.hasClass("k-state-selected"));
        });
    };


    function bindEmployeePracticeMultiSelectControl(id) {

        $("#" + id).kendoMultiSelect({
            dataTextField: "EmpPraticeAreaName",
            dataValueField: "EmpPraticeAreaID",
            loadOnDemandSettings: {
                enabled: true
            }, autoBind: false,
            dataSource: {
                transport: {
                    read: {
                        url: GetPracticeAreasAPI,
                    }
                }
            },
            virtualization: true,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.EmpPraticeAreaName#",
            headerTemplate: "<div><input type='checkbox' id='EmployeePracticeHeader'><label> Select All</label></div>",
            autoClose: false,
            // value: $scope.searchSelectedValues.listFirms,
            change: function () {
                if ($scope.lawfirmDetailEmployeeSource != undefined)
                    $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                var items = this.ul.find("li");
                checkInputs(items);
                if (this.value().length < 1) {
                    this.refresh();
                }
            }
        });

        $('#EmployeePracticeHeader').click(function () {
            if ($(this).is(':checked')) {
                $('#' + id + '_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#' + id + '_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#PracticecontainerDiv').keydown(function (e) {
            $("#EmployeePracticeHeader").attr("checked", false);
        });

        $(document).on('click', '.k-clear-value', function () {
            $("#EmployeePracticeHeader").prop('checked', false);
        });

    }

    $scope.editTemplatesTitles = {
        LawFirmTemplate: $scope.Labels.lblLFMaintAddLFTtl,
        OfficeTemplate: $scope.Labels.lblLFMaintAddLFOffTtl,
        EmployeeTemplate: $scope.Labels.lblLFMaintAddLFEmpTtl,
        RateTemplate: $scope.Labels.lblLFMaintAddLFEmpRtTtl
    };
    $scope.currentOfficeID = null;
    $scope.currentEmployeeID = null;
    $scope.TKApprovalIndicator = 'Y';

    $scope.onTabSelect = function (e) {
        $scope.newTabSelectedIndex = $(e.item).index();
        var index = $scope.tabStripLaw.select().index();
        var listView;

        switch (index) {
            case 0:
                listView = $scope.listViewLawFirm;
                break;
            case 1:
                listView = $scope.listViewOffice;
                break;
            case 2:
                listView = $scope.listViewEmployee;
                break;
            case 3:
                listView = $scope.listViewTimekeeper;
                break;
            case 4:
                listView = $scope.listViewLOB;
                break;
            case 5:
                listView = $scope.listViewlfDocs;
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
            $scope.listViewLawFirm.cancel();
            $scope.listViewOffice.cancel();
            $scope.listViewEmployee.cancel();
            $scope.listViewLOB.cancel();
            $scope.listViewlfDocs.cancel();
        }
    };
    $scope.LawfirmGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Law Firm Grid Export', 'theGrid'));
    $scope.LawfirmGridOptions.scrollable = true;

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
        },
        {
            key: "LawFirmType", Value: "LawFirmType"
        },
        {
            key: "LawFirmByDivision", Value: "LawFirmByDivision"
        }
    ];

    $scope.LawfirmGridOptions.dataSource = {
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
        pageSize: $scope.LawfirmGridOptions.pageable.pageSize,
        serverPaging: true,
        serverFiltering: true,
        schema: {
            data: "LawfirmInfoList",
            total: "TotalRows"
        },

    };
    var exportFlag = false;
    $scope.LawfirmGridOptions.excelExport = function (e) {
        var grid = e.sender;
        var columns = grid.columns;
        if (!exportFlag) {
            $.each(columns, function (index, value) {
                var col = this;
                if (col.hidden == true) {
                    col.hidden = false;
                }
            });
            e.preventDefault();
            exportFlag = true;
            setTimeout(function () {
                e.sender.saveAsExcel();
            });
        }
        else {
            $.each(columns, function (index, value) {
                var col = this;
                if (col.hidden == false) {
                    col.hidden = true;
                }
            });
            exportFlag = false;
        }
        $(".k-loading-mask").hide();
    }

    $scope.LawfirmGridOptions.autoBind = false;
    $scope.LawfirmGridOptions.detailCollapse = function (e) {
        $scope.isExpandedRow = false;
        if ($scope.collapsedLawfirmListView) {

            $scope.collapsedLawfirmListView.cancel();
        }
        $scope.listViewLawFirm.cancel();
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
        $scope.listViewLOB.cancel();

        if ($scope.collapsedLFDocsListView) {
            $scope.collapsedLFDocsListView.cancel();
        }
        $scope.listViewlfDocs.cancel();
    };

    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];
        if (data) {
            //if (data.filters[0].field == "EmployeeName") {
            //  data.filters[0].value = data.filters[0].value.split(',')[0];
            //}
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var field = $scope.GetGridFieldName(fValue['field']);

                    gridFilter.push({ field: field, operators: fValue['operator'], value: fValue['value'] });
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

    $scope.LawfirmGridOptions.detailExpand = function (e) {
        if ($scope.expandedRow != null && $scope.expandedRow[0] != e.masterRow[0]) {
            $scope.theGrid.collapseRow($scope.expandedRow);
        }
        $scope.isExpandedRow = true;
        $scope.expandedRow = e.masterRow;
        $scope.selectedRow = e.sender.dataItem($scope.expandedRow);
        $scope.companyIDcurrentRow = e.sender.dataItem($scope.expandedRow).LawFirmID;
        localStorageService.add("NewLFID", $scope.companyIDcurrentRow);
        $scope.companyNamecurrentRow = e.sender.dataItem($scope.expandedRow).LawFirm;
        $scope.OfficeIdCurrentRow = e.sender.dataItem($scope.expandedRow).OfficeID;
        $scope.UserIdCurrentRow = e.sender.dataItem($scope.expandedRow).UserID;
        $scope.EmpIdCurrentRow = e.sender.dataItem($scope.expandedRow).EmployeeID;
        $scope.OfficeNameCurrentRow = e.sender.dataItem($scope.expandedRow).OfficeName;
        $scope.EmpNameCurrentRow = e.sender.dataItem($scope.expandedRow).EmployeeName;
        $scope.RowUId = e.sender.dataItem($scope.expandedRow).uid.replaceAll("-", "");
        $scope.listViewEmployee = e.detailRow.find(".employee-details").data("kendoListView");
        if (typeof $scope.listViewEmployee.dataSource !== 'undefined' && $scope.listViewEmployee.dataSource.data().length > 0) {
            var empData = $scope.listViewEmployee.dataSource.data();
            if (empData[0].EmpStatus === "I") {
                $scope.disableAddRateButton = true;
            }
            else {
                $scope.disableAddRateButton = false;
            }
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }

        $scope.showLFDocsGrid = true;
        $scope.showAddDocument = false;
        $scope.listViewlfDocs = e.detailRow.find(".lfDocs-details").data("kendoListView");
        $scope.listViewlfDocs.element.children().find(".lfDocsGrid").data("kendoGrid").dataSource.read();

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    $scope.LawfirmGridOptions.detailInit = function (e) {
        $scope.LfId = e.data.LawFirmID;
        $scope.RowUId = e.data.uid.replaceAll("-", "");
        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            sCompanyTypeCode: "L",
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
        $scope.showLFDocsGrid = true;
        $scope.UpdateLawFirmCompanyDetails = function (inputData) {
            $.ajax({
                url: updateLawFirmAPI,
                data: inputData,
                dataType: "json",
                success: function (result) {
                    if (result === "False") {
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg5);
                        $scope.listViewLawFirm.edit($scope.listViewLawFirm.element.children().first());
                        $scope.lawfirmDetailCompanySource.at(0).dirty = true;
                    }
                    else {

                        if (result.indexOf("#") !== -1) {
                            localStorageService.add("cDirty", 'false');
                            $scope.cleanUpAfterAddLawfirm();
                            var msgLFUpdateDXError = "Law Firm Office Information could not be transferred.";
                            msgLFUpdateDXError = msgLFUpdateDXError + "<br/><br/>" + "\u2022" + "  " + result.split("#")[1];
                            showLssNotification('', msgLFUpdateDXError, 'warning');
                        }
                        else {
                            localStorageService.add("cDirty", 'false');
                            $scope.cleanUpAfterAddLawfirm();
                            showLssNotification('', 'Data saved successfully', 'success');
                            var prevValue = $scope.PrevLawfirmName;
                            var curValue = $('#LawFirmComboBox').data("kendoComboBox").text();
                            if (prevValue !== curValue) {
                                if (!$scope.disableLawfirm) {
                                    $scope.PreviousSelectedLawfirm = $('#LawFirmComboBox').data("kendoComboBox").value();
                                }
                                $('#LawFirmComboBox').data("kendoComboBox").dataSource.read();
                            }
                        }
                    }
                }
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
                            options.models[0].Locale_id = options.models[0].LawLocaleId == '' ? "1" : options.models[0].LawLocaleId;
                        }
                        //Added by Manika
                        if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                            options.models[0].AddressVerifiedByMelissa = true;
                        }
                        else {
                            options.models[0].AddressVerifiedByMelissa = false;
                        }
                        // $scope.IsBarAdmittanceDate = true;


                        options.models[0].LawLocaleId = options.models[0].Locale_id;
                        options.models[0].Addr1 = $("#LFAddr1").val();
                        options.models[0].Addr2 = $("#LFAddr2").val();
                        options.models[0].Addr3 = $("#Addr3").val();
                        //SB                        
                        var ctrl = $("#lawfirmByDivision").data("kendoMultiSelect").value();
                        var lawfirmTypeCtrl3 = $(".lawfirmType").find('select').data("kendoComboBox").text()
                        //options.models[0].LFBYDIV = $scope.showLFByDiv && $(".lawfirmType").find('select').data("kendoComboBox").text().toUpperCase() == 'NON-PANEL' ? ctrl.join(';') == "" ? '0' : ctrl.join(';') : '0';
                        if (($scope.showLFByDiv && lawfirmTypeCtrl3.toUpperCase() == 'NON-PANEL') || ($scope.showLFByDiv && $scope.ParentCompanyName == 'Crawford' && lawfirmTypeCtrl3 == 'Client'))
                            options.models[0].LFBYDIV = ctrl.join(';') == "" ? '0' : ctrl.join(';');
                        else
                            options.models[0].LFBYDIV = '0';
                        //SB
                        // update LawFirm
                        var SelectedLFCertiItems = $('#FirmCertitems_' + options.models[0].LawfirmID).data('kendoMultiSelect').value();
                        options.models[0].LawFirmCertData = [];
                        for (var i = 0; i < SelectedLFCertiItems.length; i++) {
                            var ValTK = "" + SelectedLFCertiItems[i];
                            options.models[0].LawFirmCertData.push({ LawFirmCertificationID: ValTK })
                        }

                        if ($scope.statusInitialValueOnLawFirmEdit != options.models[0].Status && $scope.statusInitialValueOnLawFirmEdit != false) {
                            if ($scope.statusInitialValueOnLawFirmEdit == "A") {
                                var from = 'Active';
                                var to = 'Inactive';
                                msg1 = "You are going to set this Firm as Inactive. Doing so will set all the corresponding offices and employees as Inactive. <br /> Are you sure you want to continue?"
                            }
                            else {
                                var from = 'Inactive';
                                var to = 'Active';
                                msg1 = "The status code is changing from " + from + " to " + to + ". Do you wish to continue?"
                            }
                            bootbox.dialog({
                                message: msg1,
                                title: "Legal Solutions Suite",
                                buttons: {
                                    Yes: {
                                        label: "Yes",
                                        callback: function () {
                                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                                            $scope.PrevLawfirmName = options.models[0].Lawfirm;
                                            $scope.UpdateLawFirmCompanyDetails({
                                                iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, Lawfirm: JSON.stringify(options.models[0])
                                            });

                                        }
                                    },
                                    No: {
                                        label: "No",
                                        callback: function () {
                                            $scope.listViewLawFirm.dataSource.read();
                                        }
                                    }
                                }
                            });
                        }
                        else {
                            localStorageService.add("cDirty", 'false');
                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                            if ($(".lawfirmType").find('select').data("kendoComboBox") !== null) {
                                options.models[0].LawfirmTypeId = $(".lawfirmType").find('select').data("kendoComboBox").value() === "" ? '0' : $(".lawfirmType").find('select').data("kendoComboBox").value();
                            }
                            $scope.PrevLawfirmName = options.models[0].Lawfirm;
                            $scope.UpdateLawFirmCompanyDetails({
                                iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, Lawfirm: JSON.stringify(options.models[0])
                            });
                        }
                    } else if (operation === "destroy") {
                        return {
                            sEnvID: localStorageService.get("userProfileData").EnvId, sCompanyID: e.data.LawFirmID, sEmpID: e.data.EmployeeID
                        };
                    }
                }
            },
            requestEnd: function (e) {
                if (e.type === "destroy") {
                    if (e.response !== "") {
                        //toaster.pop('error', e.response);
                        showLssMessage("", e.response);
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    } else {
                        showLssNotification('', 'Data deleted successfully', 'success');
                    }
                    $scope.theGrid.refresh();
                }
                if (e.type === 'read') {
                    if (e.response !== "") {
                        $scope.IsLawFirmTypeEnabled = e.response.CompanyData[0].IsLawFirmTypeEnabled;
                    }
                }
            },
            batch: true,
            schema: {
                data: "CompanyData",
                model: {
                    id: "LawfirmID",
                    fields: {
                        LawfirmID: {
                            editable: false, nullable: true
                        },
                        Lawfirm: "Lawfirm",
                        City: "City",
                        StateId: {
                            type: "string"
                        },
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
                        Addr1: {
                            type: "string"
                        },
                        Addr2: {
                            type: "string"
                        },
                        Addr3: {
                            type: "string"
                        },
                        PostalCode: {
                            type: "string"
                        },
                        CountryCode: {
                            type: "string"
                        },
                        Status: {
                            type: "string"
                        },
                        PayType: {
                            type: "string"
                        },
                        WebSite: {
                            type: "string"
                        },
                        Email: {
                            validation: {
                                email: true, required: true
                            }
                        },
                        LawfirmTypeId: {
                            type: "string"
                        },
                        LawfirmTypeDesc: { type: "string" },
                        ServiceArea: { type: "string" },
                        EBillOnly: {
                            type: "boolean"
                        },
                        SubmitEBill: {
                            type: "boolean"
                        },
                        TrainingCaseMngmnt: {
                            type: "boolean"
                        },
                        MHRating: { type: "string" },
                        NationalCounsel: {
                            type: "boolean"
                        },
                        ByPassAnalysis: { type: "boolean" },
                        Culture: {
                            type: "string"
                        },
                        Guidelinces: {
                            type: "string"
                        },
                        TaxID: {
                            type: "string"
                        },
                        CurrencyCode: {
                            type: "string"
                        },
                        EmailImageLoc: { type: "string" },
                        CaseMangmnt: { type: "string" },
                        LawLocaleId: {
                            type: "string"
                        },
                        HighExposure: {
                            type: "boolean"
                        },
                        LawFirmCertData: {

                        }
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
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg11);
                        $scope.listViewOffice.edit($scope.listViewOffice.element.children().first());
                        $scope.lawfirmDetailOfficeSource.at(0).dirty = true;
                    }
                    else {

                        if (result.indexOf("#") !== -1) {
                            localStorageService.add("cDirty", 'false');
                            $scope.cleanUpAfterAddOffice();
                            var msgLFOUpdateDXError = "Law Firm Office Information could not be transferred.";
                            msgLFOUpdateDXError = msgLFOUpdateDXError + "<br/><br/>" + "\u2022" + "  " + result.split("#")[1];
                            showLssNotification('', msgLFOUpdateDXError, 'warning');
                        }
                        else {
                            localStorageService.add("cDirty", 'false');
                            $scope.flag = 0;
                            $scope.cleanUpAfterAddOffice();

                            showLssNotification('', 'Data saved successfully', 'success');
                            //  $scope.addOffice();
                        }
                    }
                },
            });
        }
        $scope.IsLawFirmEditDisabled = false;
        $scope.DisableLFirm = false;
        $scope.DisableNameTaxIdArch = false;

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
                        options.models[0].Addr1 = $("#officeAddr1").val();
                        options.models[0].Addr2 = $("#officeAddr2").val();
                        options.models[0].Addr3 = $("#officeAddr3").val();
                        //Added by Manika
                        if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                            options.models[0].AddressVerifiedByMelissa = true;
                        }
                        else {
                            options.models[0].AddressVerifiedByMelissa = false;
                        }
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
                                title: "Legal Solutions Suite",
                                buttons: {
                                    Yes: {
                                        label: "Yes",
                                        callback: function () {
                                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                                            $scope.UpdateLawFirmOfficeDetails({
                                                iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmOffice: JSON.stringify(options.models[0])
                                            });

                                        }
                                    },
                                    No: {
                                        label: "No",
                                        callback: function () {
                                            $scope.listViewOffice.dataSource.read();
                                        }
                                    }
                                }
                            });
                        }
                        else {
                            localStorageService.add("cDirty", 'false');
                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                            $scope.UpdateLawFirmOfficeDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmOffice: JSON.stringify(options.models[0]) });
                        }
                    } else if (operation === "destroy") {
                        return {
                            sEnvID: localStorageService.get("userProfileData").EnvId, sOfficeID: e.data.OfficeID, sEmpID: e.data.EmployeeID
                        };
                    }
                }
            },
            requestEnd: function (e) {
                if (e.type === "destroy") {
                    if (e.response !== "") {
                        //toaster.pop('error', e.response);
                        showLssMessage("", e.response);
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    } else {
                        showLssNotification('', 'Data deleted successfully', 'success');
                    }
                    $scope.theGrid.refresh();
                } else if (e.type === "read") {
                    if (e.response.OfficeData[0] === null) {
                        $scope.isOfficeDetailInformation = false;
                        $(".office-details").append("<h3>No records available</h3>");
                        $scope.pLawfirm = e.response.CompanyData[0].Lawfirm;
                        $scope.pAddr1 = e.response.CompanyData[0].Addr1;
                        $scope.pCity = e.response.CompanyData[0].City;
                        $scope.pPostalCode = e.response.CompanyData[0].PostalCode;
                        $scope.pCountryCode = e.response.CompanyData[0].CountryCode;
                        $scope.pStateCode = e.response.CompanyData[0].StateCode;
                        $scope.pAddr2 = e.response.CompanyData[0].Addr2;
                        $scope.pAddr3 = e.response.CompanyData[0].Addr3;
                        $(".office-details").append($compile("<a class='k-button' href='' ng-click='addOffice(pLawfirm, pAddr1, pCity, pPostalCode, pCountryCode, pStateCode, $event,pAddr2,pAddr3)'>Add office to this company</a>")($scope));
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
                        Office: {
                            type: "string"
                        },
                        City: {
                            type: "string"
                        },
                        StateId: {
                            type: "string"
                        },
                        StateCode: {
                            type: "string",
                            validation: {
                                required: true,
                                statevalidation: function (input) {
                                    if (input.is("[name='state']") && input[0].value === "" && input[0].textContent !== "No Valid States") {
                                        input.attr("data-statevalidation-msg", "Selection required");
                                        return false;
                                    }

                                    return true;
                                }
                            }
                        },
                        Addr1: {
                            type: "string"
                        },
                        Addr2: {
                            type: "string"
                        },
                        Addr3: {
                            type: "string"
                        },
                        PostalCode: {
                            type: "string"
                        },
                        CountryCode: {
                            type: "string"
                        },
                        OfficeCode: {
                            type: "string"
                        },
                        StatusOffice: "Status",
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
                        PrimaryContact: {
                            type: "string"
                        },
                        PrimaryContactId: { type: "string" },
                        BillingContact: { type: "string" },
                        BillingContactId: { type: "string" },
                        Email: {
                            validation: {
                                email: true, required: true
                            }
                        },
                        AdditionalContact: {
                            type: "string"
                        },
                        AdditionalContactId: {
                            type: "string"
                        },
                        FirmtaxId: { type: "string" },
                        AccountNo: {
                            type: "string"
                        },
                        CompanyID: {
                            type: "string"
                        },
                        FirmStatusCd: {
                            type: "string"
                        },
                        AllLFOfficesUpdate: {
                            type: "string"
                        },
                        OfficeID: { editable: false, nullable: true },
                        OfficeTypeCD: {
                            type: "string"
                        },
                        RelatedOfficeID: { type: "string" },
                        TransitRoutingNo: { type: "string" }
                    }
                }
            }
        });

        $scope.UpdateLawFirmEmployeeDetails = function (inputData) {
            $scope.checkboxModel.AddTkRates = JSON.parse(inputData.LawfirmEmployee).AddTkRates;
            var MovetoaddTKRates = JSON.parse(inputData.LawfirmEmployee).AddTkRates;
            $.ajax({
                url: updateLawFirmEmployeeAPI,
                data: inputData,
                dataType: "json",
                success: function (data, textStatus, xhr) {

                    if (data.indexOf("#") != -1) {
                        var errorMessage = "";
                        var Errors = new Array();
                        Errors = data.split('#');

                        errorMessage = "Attorney Information could not be transferred.";
                        for (i = 1; i < Errors.length; i++) {
                            errorMessage = errorMessage + "Error" + " \n" + Errors[i];
                        }
                        bootbox.alert({
                            message: errorMessage, title: "Information"
                        });

                        data = Errors[0];
                    }

                    switch (data) {
                        case "-1":
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.LawfirmEmployeeNameAlreadyExistsMsg);
                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                            break;
                        case "-2":
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.LawfimrEmployeeCodeAlreadyExistsMsg);
                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                            break;
                        case "-3":
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.DuplicateUserIdMsg);
                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                            break;
                        case "-4":
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg3);
                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                            break;
                        default:
                            $scope.lawfirmDetailOfficeSource.read();
                            localStorageService.add("cDirty", 'false');
                            if ($scope.checkboxModel.AddAnotherEmployee) {
                                $scope.addEmployee();
                            } else if (MovetoaddTKRates) {
                                $scope.addRate($scope.currentLawfirm, $scope.currentOfficeID, $scope.currentEmployeeID);
                            } else {
                                $scope.flag = 0;
                                $scope.cleanUpAfterAddEmployee();
                            }
                            showLssNotification('', 'Data saved successfully', 'success');
                            break;
                    }
                },
                error: function () {
                    showLssNotification('', 'An error occurred', 'danger');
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
                        var PracId = "";
                        var currentEmpPractice = "";
                        var MultiselectId = options.models[0].EmployeeID;
                        $scope.Practiceitems = $('#' + MultiselectId).data("kendoMultiSelect").value();
                        angular.forEach($scope.Practiceitems, function (value, key) {
                            if (value != 0)
                                PracId = PracId + value + ',';
                        });
                        var empractID = PracId.slice(0, -1);
                        var multiDataItems = $('#' + MultiselectId).data("kendoMultiSelect").dataItems();
                        for (var i = 0; i < multiDataItems.length; i++) {
                            currentEmpPractice = currentEmpPractice + multiDataItems[i].EmpPraticeAreaName + ",";
                        }
                        var EmpPractName = currentEmpPractice.slice(0, -1);
                        if (typeof options.models[0].EmpPraticeAreaID !== 'undefined') {
                            options.models[0].EmpPraticeAreaID = empractID;
                            options.models[0].EmpPraticeAreaName = EmpPractName;
                        }
                        options.models[0].OfficeID = $('.OfficeID').find("select").data("kendoComboBox").value(); // Subhash
                        //var logonStatusVal = localStorageService.get("logonStatusVal");
                        //if (logonStatusVal != null)
                        //    options.models[0].EmpStatus = logonStatusVal;
                        options.models[0].UserID = $("#UserID").val();
                        // Set changed Diversity values on update
                        options.models[0].EmpGenderID = $('#EmployeeGender_' + options.models[0].EmployeeID).data("kendoComboBox").value();
                        options.models[0].EmpGenderDesc = $('#EmployeeGender_' + +options.models[0].EmployeeID).data("kendoComboBox").text();
                        options.models[0].EmpEthnicityID = $('#EmployeeEthnicity_' + +options.models[0].EmployeeID).data("kendoComboBox").value();
                        options.models[0].EmpEthnicityDesc = $('#EmployeeEthnicity_' + +options.models[0].EmployeeID).data("kendoComboBox").text();

                        var SelectedOtherTKItems = $('#ddlOtherTkitems_' + +options.models[0].EmployeeID).data('kendoMultiSelect').value();
                        options.models[0].EmpOtherTkData = [];
                        for (var i = 0; i < SelectedOtherTKItems.length; i++) {
                            var ValTK = "" + SelectedOtherTKItems[i];
                            options.models[0].EmpOtherTkData.push({ EmpOtherTkID: ValTK })
                        }

                        options.models[0].AddTkRates = $scope.AddTkRatesChecked;
                        options.models[0].LocaleId = options.models[0].LocaleId == "" ? "1" : options.models[0].LocaleId;
                        var adDate = typeof options.models[0].BarAdmittanceDate === 'undefined' ? "" : kendo.parseDate(options.models[0].BarAdmittanceDate);
                        options.models[0].BarAdmittanceDate = kendo.toString(adDate, "MM-dd-yyyy");
                        options.models[0].YearsOfExperience = options.models[0].YearsOfExperience == "" ? "0" : options.models[0].YearsOfExperience;
                        if ($scope.statusInitialValueOnLawFirmEdit != options.models[0].EmpStatus && $scope.statusInitialValueOnLawFirmEdit != false) {
                            if ($scope.statusInitialValueOnLawFirmEdit == "A") {
                                var from = 'Active';
                                var to = 'Inactive';
                            }
                            else {
                                var from = 'Inactive';
                                var to = 'Active';
                            }
                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                            localStorageService.add("cDirty", 'false');
                            bootbox.dialog({
                                message: "The employee status is changing from " + from + " to " + to + ". Do you wish to continue?",
                                title: "Legal Solutions Suite",
                                buttons: {
                                    Yes: {
                                        label: "Yes",
                                        callback: function () {
                                            $scope.currentLawfirm = options.models[0].CompanyID;
                                            $scope.currentOfficeID = options.models[0].OfficeID;
                                            $scope.currentEmployeeID = options.models[0].EmployeeID;
                                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                                            $scope.UpdateLawFirmEmployeeDetails({
                                                iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmEmployee: JSON.stringify(options.models[0])
                                            });
                                            localStorageService.add("cDirty", 'false');
                                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                                            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;

                                        }
                                    },
                                    No: {
                                        label: "No",
                                        callback: function () {
                                            $scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                                            $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                                            localStorageService.add("cDirty", 'true');
                                        }
                                    }
                                }
                            });
                        }
                        else {
                            localStorageService.add("cDirty", 'false');
                            $scope.currentLawfirm = parseInt(options.models[0].CompanyID);
                            $scope.currentOfficeID = options.models[0].OfficeID;
                            $scope.currentEmployeeID = options.models[0].EmployeeID;
                            options.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                            $scope.UpdateLawFirmEmployeeDetails({
                                iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: e.data.EmployeeID, LawfirmEmployee: JSON.stringify(options.models[0])
                            });
                        }
                    } else if (operation === "destroy") {
                        return {
                            sEnvID: localStorageService.get("userProfileData").EnvId, sEmpID: e.data.EmployeeID
                        };
                    }
                }
            },
            requestEnd: function (e) {
                if (e.type === "destroy") {
                    if (e.response !== "") {
                        //toaster.pop('error', e.response);
                        showLssMessage("", e.response);
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    } else {
                        showLssNotification('', 'Data deleted successfully', 'success');
                    }
                    $scope.theGrid.refresh();
                } else if (e.type === "read") {
                    if (e.response.EmployeeData[0] === null) {
                        $scope.disableAddRateButton = true;
                        $(".employee-details").append("<h3>No records available</h3>");
                        if (e.response.OfficeData.length > 0 && e.response.OfficeData[0] !== null) {
                            $scope.pCompanyID = parseInt(e.response.OfficeData[0].CompanyID);
                            $scope.pOffice = e.response.OfficeData[0].Office;
                            $(".employee-details").append($compile("<a class='k-button' href='' ng-click='addEmployee(pCompanyID, pOffice, $event)'>Add employee to this office</a>")($scope));
                        }
                        else if (e.response.CompanyData.length > 0 && e.response.CompanyData[0] !== null) {
                            $scope.pCompanyID = parseInt(e.response.CompanyData[0].LawfirmID);
                            $(".employee-details").append($compile("<a class='k-button' href='' ng-click='addEmployee(pCompanyID , \"\", $event)'>Add employee to this company</a>")($scope));
                        }
                        $(".k-loading-mask").hide();
                    }
                    else {
                        $scope.IsLawFirmEditDisabled = e.response.IsLawFirmEditDisabled;
                        $scope.BarAdmittanceDate = kendo.toString(kendo.parseDate(e.response.EmployeeData[0].BarAdmittanceDate), 'MM/dd/yyyy');
                        $scope.YearsOfExperience = e.response.EmployeeData[0].YearsOfExperience;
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
                            $scope.DisableLFirm = e.response.IsLawFirmEditDisabled;
                        }

                        $scope.disableAddRateButton = (e.response.EmployeeData[0].EmpStatus === "I");
                        $scope.disableEmployeeStatus = (e.response.EmployeeData[0].EmpStatus === "I") && (e.response.OfficeData[0].Status === "I");
                    }
                    //LSS-11806 Disable text fields for lawfirm maintenece for progressive
                    if ($scope.currentCompanyTypeCode == "L" && $scope.ParentCompanyName == "Progressive") {
                        $scope.DisableLFirm = true;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    } else {
                        $scope.DisableLFirm = e.response.IsLawFirmEditDisabled;
                    }

                    if ($scope.currentCompanyTypeCode == "L" && $scope.ParentCompanyName.toUpperCase() == "ARCH") {
                        $scope.DisableNameTaxIdArch = true;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }

                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
                else if (e.type === "update") {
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
                        FirstName: {
                            type: "string"
                        },
                        MidInitial: {
                            type: "string"
                        },
                        LastName: {
                            type: "string"
                        },
                        UserID: {
                            type: "string"
                        },
                        TimekeeperInit: {
                            type: "string"
                        },
                        Title: {
                            type: "string"
                        },
                        EmpStatus: {
                            type: "string"
                        },
                        UserGroupCode: {
                            type: "string"
                        },
                        Phone: {
                            type: "string"
                        },
                        CellPhone: {
                            type: "string"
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
                        CatgCode: {
                            type: "string"
                        },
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
                        CompanyID: {
                            type: "string"
                        },
                        EmpCode: {
                            type: "string"
                        },
                        EmployeeID: {
                            editable: false, nullable: true
                        },
                        EmpManagerID: {
                            type: "string"
                        },
                        OfficeID: {
                            type: "string"
                        },
                        LoginStatusCode: {
                            type: "string"
                        },
                        UserIDBO: {
                            type: "string"
                        },
                        PasswordBO: {
                            type: "string"
                        },
                        ResetPWD: {
                            type: "string",
                            defaultValue: 'N'
                        },
                        LocaleId: {
                            type: "number"
                        },
                        EmpPraticeAreaID: { type: "string" },
                        EmpPraticeAreaName: {
                            type: "string"
                        },
                        BarAdmittanceDate: {
                            type: "date"
                        },
                        YearsOfExperience: {
                            type: "number"
                        },
                        EmpGenderID: {},
                        EmpGenderDesc: {},
                        EmpEthnicityID: {},
                        EmpEthnicityDesc: {},
                        EmpOtherTkData: {}
                    }
                }
            }
        });

        var lawfirmDetailRateInfoSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: lawfirmDetailsAPI,
                    data: inputData
                }
            },
            pageSize: 5,
            schema: {
                data: "TimeKeeperData",
                model: {
                    id: "",
                    fields: {
                        MatterID: {
                            type: "number", format: "{0:n0}"
                        },
                        HourlyRate: {
                            type: "number", format: "{0:n4}"
                        },
                        EffDate: { type: "date" },
                        ExpDate: {
                            type: "date"
                        },
                    }
                },
                total: function (response) {
                    return response.TimeKeeperData.length;
                }
            }
        });

        $scope.lawfirmDetailLOBListViewSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([{}]);
                },
                update: function (e) {
                    e.data.models[0].FirmOfficeId = $scope.lawfirmDetailOfficeSource.at(0).OfficeID;
                    e.data.models[0].OfficeName = $scope.lawfirmDetailOfficeSource.at(0).Office;
                    e.data.models[0].CompanyId = $scope.lawfirmDetailCompanySource.at(0).LawfirmID;

                    $.ajax({
                        url: updateLOBTypeEntryAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId, sLOBType: JSON.stringify(e.data.models[0])
                        },
                        dataType: "json",
                        success: function (result) {
                            $scope.listViewLOB.dataSource.data([{}]);
                            $scope.SetLawfirmDetailLOBInfoSource();
                        }
                    });
                },
                create: function (e) {
                    e.data.models[0].FirmOfficeId = $scope.lawfirmDetailOfficeSource.at(0).OfficeID;
                    e.data.models[0].OfficeName = $scope.lawfirmDetailOfficeSource.at(0).Office;
                    $scope.showLOBGrid = true;
                    $.ajax({
                        url: addLOBTypeEntryAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId, sLOBType: JSON.stringify(e.data.models[0])
                        },
                        dataType: "json",
                        success: function (result) {
                            $scope.listViewLOB.dataSource.data([{}]);
                            $scope.SetLawfirmDetailLOBInfoSource();
                        }
                    });
                },
            },
            batch: true,
            schema: {
                model: {
                    id: "FirmOfficeId",
                    fields: {
                        FirmOfficeId: {
                            type: "number"
                        },
                        DivisionId: {
                            type: "number",
                            validation: {
                                required: true,
                                lobdivisionvalidation: function (input) {
                                    if (input.is("[name='LOBDivisionComboBox']") && input[0].value === "0") {
                                        input.attr("data-lobdivisionvalidation-msg", "Selection required");
                                        return false;
                                    }

                                    return true;
                                }
                            }
                        },
                        CompanyName: {
                            type: "string"
                        },
                        LineOfBusinessCd: {
                            type: "string"
                        },
                        LineOfBusinessDesc: {
                            type: "string",
                            validation: {
                                required: true,
                                lobdescvalidation: function (input) {
                                    if (input.is("[name='LOBDescComboBox']") && input[0].value === "0") {
                                        input.attr("data-lobdescvalidation-msg", "Selection required");
                                        return false;
                                    }

                                    return true;
                                }
                            }
                        },
                        LawFirmLobTypeId: {
                            type: "number"
                        },
                        LawFirmLobTypeDesc: {
                            type: "string",
                            validation: {
                                required: true,
                                lobtypevalidation: function (input) {
                                    if (input.is("[name='LOBTypeComboBox']") && input[0].value === "0") {
                                        input.attr("data-lobtypevalidation-msg", "Selection required");
                                        return false;
                                    }

                                    return true;
                                }
                            }
                        },
                        OfficeName: {
                            type: "string"
                        }
                    }
                }
            }
        });
        $scope.SetLawfirmDetailLOBInfoSource = function (e) {
            $scope.listViewLOB.element.children().first().find(".LOBdetailsGrid").data("kendoGrid").dataSource.read();
        }
        $scope.selectedOfficeId = e.data.OfficeID;

        $scope.collapsedLawfirmListView = $scope.listViewLawFirm;
        $scope.collapsedOfficeListView = $scope.listViewOffice;
        $scope.collapsedEmployeeListView = $scope.listViewEmployee;
        $scope.collapsedLOBListView = $scope.listViewLOB;
        $scope.collapsedLFDocsListView = $scope.listViewlfDocs;
        $scope.listViewLawFirm = e.detailRow.find(".lawfirm-details").data("kendoListView");
        $scope.listViewOffice = e.detailRow.find(".office-details").data("kendoListView");
        $scope.listViewEmployee = e.detailRow.find(".employee-details").data("kendoListView");
        var gridRateInfo = e.detailRow.find(".rate-details").data("kendoGrid");
        $scope.listViewLOB = e.detailRow.find(".LOB-details").data("kendoListView");
        $scope.listViewlfDocs = e.detailRow.find(".lfDocs-details").data("kendoListView");

        //Attach the datasource to the detail lawfirm listview
        $scope.listViewLawFirm.setDataSource($scope.lawfirmDetailCompanySource);

        //Attach the datasource to the detail Office listview
        $scope.listViewOffice.setDataSource($scope.lawfirmDetailOfficeSource);

        //Attach the datasource to the detail Employee listview
        $scope.listViewEmployee.setDataSource($scope.lawfirmDetailEmployeeSource);

        //Attach the datasource to the detail Rate Information Grid
        gridRateInfo.setDataSource(lawfirmDetailRateInfoSource);

        //Attach the datasource to the detail Rate Information Grid
        $scope.listViewLOB.setDataSource($scope.lawfirmDetailLOBListViewSource);

        $scope.listViewLawFirm.bind("dataBound", $scope.lawFirmListViewDataBound);

        //LawFirm - Bind to the 'Edit' event of the listview which is trigerred when the listView is opened for edit
        $scope.listViewLawFirm.bind("edit", $scope.lawFirmListViewOnEdit);

        $scope.listViewLawFirm.bind("remove", $scope.lawFirmListViewOnRemove);

        //Office - Bind to the 'Edit' event of the listview which is trigerred when the listView is opened for edit
        $scope.listViewOffice.bind("edit", $scope.officeListViewOnEdit);

        $scope.listViewOffice.bind("remove", $scope.officeListViewOnRemove);

        $scope.listViewEmployee.bind("edit", $scope.employeeListViewOnEdit);

        $scope.listViewEmployee.bind("remove", $scope.employeeListViewOnRemove);

        $scope.listViewEmployee.bind("dataBound", $scope.employeeListViewDataBound);

        $scope.listViewLOB.bind("edit", $scope.LOBListViewOnEdit);

        $scope.listViewLOB.bind("cancel", $scope.LOBListViewOnCancel);

        $scope.tabStripLaw = e.detailRow.find(".tab-details").data("kendoTabStrip");

        $scope.listViewlfDocs.setDataSource($scope.lawfirmDetailLOBListViewSource);

        $scope.listViewlfDocs.bind("edit", $scope.LFDocListViewOnEdit);

        $scope.tabStripLaw.bind("select", $scope.onTabSelect);

        $scope.SetLawfirmDetailLOBInfoSource();
    };

    $scope.LawfirmGridOptions.columns = [{
        field: "LawFirm",
        template: "#= (CompanyStatus === 'I'?'<i class=\"fa fa-flag fa-2x\" style=\"font-size: 10px;\"></i> ' + LawFirm : LawFirm) #",
        title: $scope.Labels.ADLS_CompanyName
    }, {
        field: "OfficeName",
        template: "#= (OfficeStatus === 'I'?'<i class=\"fa fa-flag fa-2x\" style=\"font-size: 10px;\"></i> ' + OfficeName : OfficeName) #",
        title: $scope.Labels.ADLS_OfficeName
    }, {
        field: "EmployeeName",
        template: "#= (EmployeeStatus === 'I'?'<i class=\"fa fa-flag fa-2x\" style=\"font-size: 10px;\"></i> ' + EmployeeName : EmployeeName) #",
        title: $scope.Labels.ADLS_EmployeeName,
        minScreenWidth: mobileWidth
    }, {
        field: "UserID",
        title: $scope.Labels.ADLS_UserId,
        minScreenWidth: tabletWidth,
        attributes: {
            "class": "textalignright"
        }, headerAttributes: {
            "class": "textalignright"
        }
    }, {
        field: "Email",
        title: $scope.Labels.ADLS_EmailAddress,
        minScreenWidth: tabletWidth
    }, {
        field: "TKInit",
        title: $scope.Labels.ADLS_TKInit,
        minScreenWidth: tabletWidth
    }, {
        field: "UserGP",
        title: $scope.Labels.ADLS_UserGroup,
        minScreenWidth: tabletWidth
    },
    {
        field: "EmployeeStatus",
        title: $scope.Labels.empStatusComboBoxLbl,
        minScreenWidth: tabletWidth
    },
    {
        field: "LawFirmType",
        title: $scope.Labels.LFTypeLbl,
        hidden: true,
        export: true,
        menu: false
    },
    {
        field: "LawFirmByDivision",
        title: $scope.Labels.lblLFBYDiv,
        hidden: true,
        export: true,
        menu: false
    }];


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
    $scope.SaveLawfirmFormOnenter = function (value) {
        $('#' + value).trigger('click');
    };
    $scope.lawFirmListViewOnRemove = function (e) {
        e.preventDefault();

        var ctrl = this;
        var dataItem = ctrl.dataSource.at(0);

        bootbox.dialog({
            message: "Are you sure you want to delete " + dataItem.Lawfirm + "?",
            title: "",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $scope.PreviousSelectedLawfirm = $('#LawFirmComboBox').data("kendoComboBox").value();
                        $scope.PreviousSelectedOffice = $('#OfficeComboBox').data("kendoComboBox").value();
                        if (typeof $scope.PreviousSelectedLawfirm === 'undefined' || $scope.PreviousSelectedLawfirm === '' || $scope.PreviousSelectedLawfirm === '0') {
                            $scope.PreviousSelectedLawfirm = null;
                        }
                        if (typeof $scope.PreviousSelectedOffice === 'undefined' || $scope.PreviousSelectedOffice === '' || $scope.PreviousSelectedOffice === '0' || $scope.PreviousSelectedOffice === "Must Select Division First") {
                            $scope.PreviousSelectedOffice = null;
                        }

                        ctrl.dataSource.remove(dataItem);
                        ctrl.dataSource.sync();
                        $scope.loadGrid();
                        if (!$scope.disableLawfirm) {
                            setTimeout(function () {
                                $('#LawFirmComboBox').data("kendoComboBox").dataSource.read();
                            });
                        }
                    }
                },
                No: {
                    label: "No"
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
                    label: "Yes",
                    callback: function () {
                        ctrl.dataSource.remove(dataItem);
                        ctrl.dataSource.sync();
                        $scope.loadGrid();
                    }
                },
                No: {
                    label: "No"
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
                    label: "Yes",
                    callback: function () {
                        ctrl.dataSource.remove(dataItem);
                        ctrl.dataSource.sync();
                        $scope.loadGrid();
                    }
                },
                No: {
                    label: "No"
                }
            }
        });
    }

    $scope.Mouseover = function () {
        $scope.Officedetails = $scope.OfficeNameCurrentRow + ' (' + $scope.OfficeIdCurrentRow + ')';
        $scope.EmployeeDetails = $scope.EmpNameCurrentRow + ' (' + $scope.EmpIdCurrentRow + ')';
        $scope.LawFirmDetails = $scope.companyNamecurrentRow + ' (' + $scope.companyIDcurrentRow + ')';
    }

    $scope.lawFirmListViewDataBound = function (e) {
        //if(this.dataSource.data().length == 0){
        //    $(".lawfirm-details").append("<h3>No records available</h3>");
        //}
    }

    $scope.employeeListViewDataBound = function (e) {
        //if (this.dataSource.data().length == 0) {
        //    $(".employee-details").append("<h3>No records available</h3>");
        //}
    }

    $scope.lawFirmListViewOnEdit = function (e) {
        this.element.find(".k-update-button").unbind('click');
        this.element.find(".k-update-button").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var validator = $(".lawfirm-details").kendoValidator({
                rules: {
                    ddlFirmCertitemsvalidation: function (input) {
                        if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {

                            if (input.is("[name='FirmCertitems']")) {
                            }

                            if (input.is("[name='FirmCertitems']") && ($("#FirmCertitems_" + $scope.currentLawFirm).data("kendoMultiSelect").value().length == 0)) {
                                return false;
                            }
                            return true;
                        }
                        return true;
                    },
                    lawFirmNamevalidation: function (input) {
                        if (input.is("[name='Lawfirm']") && (input.val() == "")) {
                            return false;
                        }
                        return true;
                    },
                },
                messages: {
                    ddlFirmCertitemsvalidation: "Selection Required",
                    lawFirmNamevalidation: "Law firm is required"
                }

            }).data("kendoValidator");
            if (validator === null || !$scope.showGrid) {
                validator = $("#addLawfirmListView").kendoValidator({
                    rules: {
                        ddlFirmCertitemsvalidation: function (input) {
                            if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {

                                if (input.is("[name='FirmCertitems']")) {
                                }

                                if (input.is("[name='FirmCertitems']") && ($("#FirmCertitems_null").data("kendoMultiSelect").value().length == 0)) {
                                    return false;
                                }
                                return true;
                            }
                            return true;
                        },
                        lawFirmNamevalidation: function (input) {

                            if (input.is("[name='Lawfirm']") && (input.val() == "")) {
                                return false;
                            }
                            return true;
                        },
                    },
                    messages: {
                        ddlFirmCertitemsvalidation: "Selection Required",
                        lawFirmNamevalidation: "Law firm is required"
                    }

                }).data("kendoValidator");
                if (validator.validate()) {
                    $scope.lawfirmDetailCompanySourceNew.sync();
                }
            }
            else if (validator.validate()) {
                $scope.listViewLawFirm.dataSource.sync();
            }

        });

        this.element.find(".k-cancel-button").unbind('click');
        this.element.find(".k-cancel-button").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-cancel-button").click();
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
        //panelBar.select(panelBar.element.children("li")[0]);
        //var item = panelBar.select();

        //if (item.hasClass("k-state-active")) {
        //    panelBar.collapse(item);
        //}
        $scope.closeFilter();
        $scope.listViewLawFirm = this;
        $scope.currentLawFirm = this.dataSource.at(0).LawfirmID;
        //Initialize a scope variable for the current lawfirm company details source
        $scope.lawfirmDetailCompanyDataSource = this.dataSource;

        if (this.element.find("#StatusA")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'A';
        else if (this.element.find("#StatusI")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'I';
        else
            $scope.statusInitialValueOnLawFirmEdit = false;

        //Set selected value in 'PayType' comboBox with the value from datasource
        var payTypeCtrl = this.element.find("#pay").data("kendoComboBox");
        var payTypeVal = this.dataSource.at(0).PayType;
        payTypeCtrl.select(function (dataItem) {
            return dataItem.Paytype === payTypeVal;
        });

        payTypeCtrl.bind('select', $scope.PayTypeComboBoxOnSelect);
        payTypeCtrl.unbind('change');
        payTypeCtrl.bind('change', function (e) {
            if (typeof payTypeCtrl.selectedIndex === 'undefined' || payTypeCtrl.selectedIndex === -1 || payTypeCtrl.value() === "") {
                payTypeCtrl.selectedIndex = -1;
                payTypeCtrl.value("");
            }
        });

        //Set selected value in 'Country' comboBox with the value from datasource
        $scope.countryCtrl = this.element.find(".country").find("select").data("kendoComboBox");
        var countryVal = this.dataSource.at(0).CountryCode;
        $scope.countryCtrl.select(function (dataItem) {
            return dataItem.CountryID === countryVal;
        });

        $scope.countryCtrl.unbind('change');
        $scope.countryCtrl.bind('change', $scope.CountryComboBoxOnChange);
        $scope.countryCtrl.bind('select', $scope.CountryComboBoxOnSelect);
        //countryCtrl.trigger("change");


        //Set state comboBox selected value from the grid
        $scope.stateCtrl = this.element.find(".state").find("select").data("kendoComboBox");
        var stateValue = this.dataSource.at(0).StateCode;
        var setState = true;
        $scope.stateCtrl.bind('dataBound', function () {
            if ($scope.showGrid || !setState) {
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
            if (setState) {
                setState = false;
                this.select(function (dataItem) {
                    return dataItem.StateCd === stateValue;
                });
            }
        });

        $scope.stateCtrl.bind('select', $scope.StateComboBoxOnSelect);
        $scope.stateCtrl.unbind('change');
        $scope.stateCtrl.bind('change', function (e) {
            if (typeof $scope.stateCtrl.selectedIndex === 'undefined' || $scope.stateCtrl.selectedIndex === -1 || $scope.stateCtrl.value() === "") {
                $scope.stateCtrl.selectedIndex = -1;
                $scope.stateCtrl.value("");
            }
            else {
                if ($scope.lawfirmDetailCompanyDataSource !== undefined && $scope.lawfirmDetailCompanyDataSource !== null &&
                    this.dataItem() !== undefined && this.dataItem() !== null) {
                    $scope.lawfirmDetailCompanyDataSource.at(0).StateCode = this.dataItem().StateCd;
                    $scope.lawfirmDetailCompanyDataSource.at(0).StateId = this.dataItem().StateId;
                    $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
                }
            }
            $scope.EnableVerAddressBtn('LAWFIRM');
        });
        $scope.CountryComboBoxOnChange();

        //Set selected value in 'Culture' comboBox with the value from datasource
        var cultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        var cultureVal = (this.dataSource.at(0).Culture === "") ? 'en-US' : this.dataSource.at(0).Culture;
        cultureCtrl.select(function (dataItem) {
            return dataItem.Culture === cultureVal;
        });

        cultureCtrl.bind('select', $scope.CultureComboBoxOnSelect);

        //Set selected value in 'MHRating' comboBox with the value from datasource
        var mHRatingCtrl = this.element.find(".mHRating").find("select").data("kendoComboBox");
        var mHRatingVal = this.dataSource.at(0).MHRating;
        mHRatingCtrl.select(function (dataItem) {
            return dataItem.Code === mHRatingVal;
        });

        mHRatingCtrl.bind('select', $scope.MHRatingCtrlComboBoxOnSelect);
        mHRatingCtrl.unbind('change');
        mHRatingCtrl.bind('change', function (e) {
            if (typeof mHRatingCtrl.selectedIndex === 'undefined' || mHRatingCtrl.selectedIndex === -1 || mHRatingCtrl.value() === "") {
                mHRatingCtrl.selectedIndex = -1;
                mHRatingCtrl.value("");
            }
        });

        if ($scope.showGrid) {
            $scope.RelationshipPartnerCtrl = this.element.find(".RelationshipPartner").find("select").data("kendoComboBox");

            var sourceRelationshipPartner = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: getRelationshipPartnerAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            iFirmId: $scope.currentLawFirm
                        }
                    }
                }
            });

            var PartnerDataSourceChanging = false;
            sourceRelationshipPartner.bind('change', function () {
                if (!PartnerDataSourceChanging) {
                    PartnerDataSourceChanging = true;
                    this.insert(0, {
                        EmployeeId: 0, EmployeeName: ""
                    });
                    PartnerDataSourceChanging = false;
                }
            });

            sourceRelationshipPartner.bind('requestEnd', function (e) {
                var response = e.response;

                var partnerItem = $.grep(response, function (partners) {
                    return partners.EmployeeId == relationshipPartnerIdVal;
                });

                if (partnerItem.length > 0) {
                    $scope.RelationshipPartnerName = partnerItem[0].EmployeeName;
                }
            });
            $scope.RelationshipPartnerCtrl.setDataSource(sourceRelationshipPartner);

            var relationshipPartnerIdVal = this.dataSource.at(0).RelationshipPartnerId;

            $scope.RelationshipPartnerCtrl.bind('dataBound', function () {
                $scope.RelationshipPartnerCtrl.select(function (dataItem) {
                    return dataItem.EmployeeId === parseInt(relationshipPartnerIdVal);
                });
            });

            $scope.RelationshipPartnerCtrl.bind('change', function (e) {
                var selectedVal = this.value();
                if (typeof selectedVal !== 'undefined' && selectedVal !== '' && $scope.lawfirmDetailCompanyDataSource.at(0).RelationshipPartnerId !== selectedVal) {
                    $scope.lawfirmDetailCompanyDataSource.at(0).RelationshipPartnerId = selectedVal;
                    $scope.lawfirmDetailCompanyDataSource.at(0).RelationshipPartnerName = this.text();
                    $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
                }
            });


        }
        // Bind Lawfirm Certification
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
        $("#FirmCertitems_" + this.dataSource.at(0).LawfirmID).kendoMultiSelect({
            dataTextField: "LawFirmCertificationDesc",
            dataValueField: "LawFirmCertificationID",
            value: $scope.searchSelectedValues,
            dataSource: sourceFirmCertification,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.LawFirmCertificationDesc#",
            // headerTemplate: "<div><input type='checkbox' id='divisionHeader'><label> Select All</label></div>",
            autoClose: false,
            // value: $scope.searchSelectedValues.listFirms,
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

        $('#FirmCertitems_' + this.dataSource.at(0).LawfirmID).data('kendoMultiSelect').value($scope.LFCertSelectedValues);

        //Set selected value in 'lawfirmType' comboBox with the value from datasource
        var lawfirmTypeCtrl = this.element.find(".lawfirmType").find("select").data("kendoComboBox");
        var lawfirmTypeIdVal = this.dataSource.at(0).LawfirmTypeId;
        var lawfirmTypeDescVal = this.dataSource.at(0).LawfirmTypeDesc;
        lawfirmTypeCtrl.select(function (dataItem) {
            return (dataItem.Id === lawfirmTypeIdVal) || (dataItem.Desc === lawfirmTypeDescVal);
        });

        if (($scope.showLFByDiv && lawfirmTypeDescVal.toUpperCase() == 'NON-PANEL') || ($scope.showLFByDiv && $scope.ParentCompanyName == 'Crawford' && lawfirmTypeDescVal == 'Client')) {
            $scope.isShowLFByDiv = true;
        }
        else
            $scope.isShowLFByDiv = false;

        lawfirmTypeCtrl.bind('select', $scope.LawfirmTypeCtrlComboBoxOnSelect);
        lawfirmTypeCtrl.unbind('change');
        lawfirmTypeCtrl.bind('change', function (e) {
            if (typeof lawfirmTypeCtrl.selectedIndex === 'undefined' || lawfirmTypeCtrl.selectedIndex === -1 || lawfirmTypeCtrl.value() === "") {
                lawfirmTypeCtrl.selectedIndex = -1;
                lawfirmTypeCtrl.value("");
            }
            //SB
            // clear value
            $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
            var lawfirmTypeCtrl1 = $(".lawfirmType").find('select').data("kendoComboBox").text();

            if (($scope.showLFByDiv && lawfirmTypeCtrl1.toUpperCase() == 'NON-PANEL') || ($scope.showLFByDiv && $scope.ParentCompanyName == 'Crawford' && lawfirmTypeCtrl1 == 'Client')) {
                $scope.isShowLFByDiv = true;
            }
            else
                $scope.isShowLFByDiv = false;

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            //SB
        });
        if (this.dataSource.at(0).LFBYDIV != undefined) {
            var required = $("#lawfirmByDivision").data("kendoMultiSelect");
            required.value(this.dataSource.at(0).LFBYDIV.split(','));
            $scope.selectedIds = this.dataSource.at(0).LFBYDIV.split(',');
        }

        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();

        //setTimeout(function () {
        //    $(window).trigger('resize');
        //});

        $scope.MelissaAutoComplete("LAWFIRM");
    }

    $scope.officeListViewOnEdit = function (e) {
        this.element.find(".k-update-button").unbind('click');
        this.element.find(".k-update-button").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var validator = $(".office-details").kendoValidator().data("kendoValidator");
            if (validator === null || !$scope.showGrid) {
                validator = $("#addOfficeListView").kendoValidator({
                    rules: {
                        selectionRequired: function (input) {
                            if ((input.is("[name='officeLawFirmComboBox']")) && input[0].value === "") {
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
                            if (!$scope.OfficevendorId) {
                                if (input.is("[name='Tollfree']") && input[0].value !== '') {
                                    if (input.is("[name='Tollfree']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                        return false;
                                    }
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

                                if (input.is("[name='Email']") && !commonLssService.isValidEmailAddress(input[0].value)) {
                                    return false;
                                }
                            }
                            return true;
                        }

                    }
                }).data("kendoValidator");
                if (validator.validate()) {
                    $scope.officeDetailCompanySourceNew.sync();
                }
            }
            validator = $("#editOffice").kendoValidator({
                rules: {
                    phonevalidation: function (input) {
                        if (input.is("[name='Phone']") && input[0].value !== '') {
                            if (input.is("[name='Phone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    tollvalidation: function (input) {
                        if (!$scope.OfficevendorId) {
                            if (input.is("[name='Tollfree']") && input[0].value !== '') {
                                if (input.is("[name='Tollfree']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                    return false;
                                }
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

                            if (input.is("[name='Email']") && !commonLssService.isValidEmailAddress(input[0].value)) {
                                return false;
                            }
                        }
                        return true;
                    }
                }
            }).data("kendoValidator");



            if (validator.validate()) {
                $scope.listViewOffice.dataSource.sync();
            }
        });
        this.element.find(".k-cancel-button").unbind('click');
        this.element.find(".k-cancel-button").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-cancel-button").click();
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

        //if ($scope.OfficevendorId) {
        //    $scope.Labels.ValidationMsg4 = 'Invalid Vendor Id Number';
        //    $('#OfficeToll').attr('data-tollvalidation-msg', 'Invalid Vendor Id Number');
        //}

        $("#OfficePhone").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        if ($scope.OfficeTollLbl === true) {
            $("#OfficeToll").kendoMaskedTextBox({
                mask: "(000) 000-0000"
            });
            $scope.Labels.ValidationMsg4 = 'Invalid Toll free Number';
        }
        $("#OfficeFax").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });

        //panelBar.select(panelBar.element.children("li")[0]);
        //var item = panelBar.select();

        //if (item.hasClass("k-state-active")) {
        //    panelBar.collapse(item);
        //}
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

        $scope.countryOfficeCtrl.bind('change', $scope.CountryOfficeComboBoxOnChange);
        $scope.countryOfficeCtrl.bind('select', $scope.CountryOfficeComboBoxOnSelect);

        //Set state comboBox selected value from the grid
        $scope.officeStateValue = this.dataSource.at(0).StateCode;
        $scope.officeSetState = true;
        $scope.stateOfficeCtrl.bind('dataBound', function () {
            if ($scope.showGrid || !$scope.officeSetState) {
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
            if ($scope.officeSetState) {
                $scope.officeSetState = false;
                this.select(function (dataItem) {
                    return dataItem.StateCd === $scope.officeStateValue;
                });
            }
        });
        $scope.stateOfficeCtrl.unbind('change');
        $scope.stateOfficeCtrl.bind('change', function (e) {
            if (typeof $scope.stateOfficeCtrl.selectedIndex === 'undefined' || $scope.stateOfficeCtrl.selectedIndex === -1 || $scope.stateOfficeCtrl.value() === "") {
                $scope.stateOfficeCtrl.selectedIndex = -1;
                $scope.stateOfficeCtrl.value("");
            }
            $scope.EnableVerAddressBtn('LAWFIRM_OFFICE');
        });
        $scope.stateOfficeCtrl.bind('change', $scope.StateOfficeComboBoxOnChange);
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
                    this.insert(0, {
                        EmpID: 0, EmpName: ""
                    });
                    contactDataSourceChanging = false;
                }
            });

            sourceContacts.bind('requestEnd', function (e) {
                var response = e.response;

                var primaryContactItem = $.grep(response, function (contact) {
                    return contact.EmpID == primaryContactIdVal;
                });

                if (primaryContactItem.length > 0) {
                    $scope.PrimaryContactName = primaryContactItem[0].EmpName;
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

            $scope.OfficeLawFirmCtrl = this.element.find("#officeLawFirmComboBox").data("kendoComboBox");
            $scope.OfficeLawFirmCtrl.unbind("dataBound");
            $scope.OfficeLawFirmCtrl.bind("dataBound", $scope.lawfrimCtrlDataBound);
            $scope.OfficeLawFirmCtrl.unbind('change');
            $scope.OfficeLawFirmCtrl.bind('change', $scope.officeLawFirmComboBoxChange);
            $('#officeLawFirmComboBox').data("kendoComboBox").list.width("auto");



            var billingContactCtrl = this.element.find(".BillingContacts").find("select").data("kendoComboBox");
            billingContactCtrl.unbind('change');
            billingContactCtrl.bind('change', function (e) {
                if (typeof billingContactCtrl.selectedIndex === 'undefined' || billingContactCtrl.selectedIndex === -1 || billingContactCtrl.value() === "") {
                    billingContactCtrl.selectedIndex = -1;
                    billingContactCtrl.value("");
                }
            });
        }

        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();

        //setTimeout(function () {
        //    $(window).trigger('resize');
        //});

        if ($scope.melissaAddressCount == 0) {
            $scope.MelissaAutoComplete("LAWFIRM_OFFICE");
            $scope.melissaAddressCount = 1;
        }
    }
    $scope.lawfrimCtrlDataBound = function () {
        //this.select(0);
        //this.trigger("change");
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
            var companyId = this.dataItem().LawFirmID;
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
    $scope.logonStatusDataSource = new kendo.data.DataSource({
        data: [
            { LogonStatusID: "", LogonStatusName: "None" },
            { LogonStatusID: "A", LogonStatusName: "Active" },
            {
                LogonStatusID: "I", LogonStatusName: "Inactive"
            },
            {
                LogonStatusID: "L", LogonStatusName: "Locked"
            }
        ]
    });

    $scope.lawFirmCtrlDataBound = function () {
        if ($scope.disableLawfirm) {
            this.select(this.ul.children().eq(0));
            this.close();
            this.trigger("change");
        }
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
    $scope.rateListViewOnEdit = function (event) {
        this.element.find(".k-update-button").unbind('click');
        this.element.find(".k-update-button").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var validator = $(".rate-details").kendoValidator().data("kendoValidator");
            if (validator === null || !$scope.showGrid) {
                validator = $("#addRateListView").kendoValidator().data("kendoValidator");
                if (validator.validate()) {
                    $scope.rateDetailCompanySourceNew.sync();
                }
            } else if (validator.validate()) {
                $scope.listViewTimekeeper.dataSource.sync();
            }
        });

        this.element.find(".k-cancel-button").unbind('click');
        this.element.find(".k-cancel-button").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-cancel-button").click();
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
        //panelBar.select(panelBar.element.children("li")[0]);
        //var item = panelBar.select();

        //if (item.hasClass("k-state-active")) {
        //    panelBar.collapse(item);
        //}
        $scope.closeFilter();

        $scope.rateLawFirmCtrl = this.element.find('#rateLawFirmComboBox').data("kendoComboBox");
        $scope.rateLawFirmCtrl.unbind("dataBound");
        $scope.rateLawFirmCtrl.unbind('change');
        $scope.rateLawFirmCtrl.bind('change', $scope.rateLawFirmComboBoxChange);


        $scope.rateOfficeCtrl = this.element.find('#rateOfficeComboBox').data("kendoComboBox");
        $scope.rateEmployeeCtrl = this.element.find('#rateEmployeeComboBox').data("kendoComboBox");

        $scope.rateLawFirmCtrl.bind("dataBound", $scope.lawFirmCtrlDataBound);

        $scope.rateOfficeCtrl.bind('change', $scope.rateOfficeComboBoxChange);
        $scope.rateOfficeCtrl.bind("dataBound", $scope.rateOfficeCtrlDataBound);
        $scope.rateEmployeeCtrl.bind("dataBound", $scope.rateEmployeeCtrlDataBound);
        $scope.rateEmployeeCtrl.bind('select', $scope.rateEmployeeComboBoxSelect);
        $('#rateLawFirmComboBox').data("kendoComboBox").list.width("auto");

        $('#rateEmployeeComboBox').data("kendoComboBox").list.width("auto");

        $scope.rateEmployeeCtrl.unbind('change');
        $scope.rateEmployeeCtrl.bind('change', function (e) {
            if (typeof $scope.rateEmployeeCtrl.selectedIndex === 'undefined' || $scope.rateEmployeeCtrl.selectedIndex === -1 || $scope.rateEmployeeCtrl.value() === "") {
                $scope.rateEmployeeCtrl.selectedIndex = -1;
                $scope.rateEmployeeCtrl.value("");
            }
        });

        this.element.find("#rateMatterID").kendoNumericTextBox({
            format: "#",
            min: 0,
            decimals: 0,
            spinners: false
        });

        this.element.find("#rateHourlyRate").kendoNumericTextBox({
            format: "n4",
            min: 0,
            spinners: false
        });

        //this.element.find("#rateEffectiveDate").kendoDatePicker({
        //    format: "MM/dd/yyyy"
        //});

        $scope.rateDivisionCtrl = this.element.find("#rateDivision").data("kendoComboBox");
        $scope.rateDivisionCtrl.bind("dataBound", function () {
            if (this.dataSource.data().length > 0) {
                if ($scope.currentRateDivisionID !== null) {
                    this.select(function (dataItem) {
                        return dataItem.DivisionID === $scope.currentRateDivisionID;
                    });
                    this.trigger("change");
                }
            }
        });
        $scope.rateDivisionOfficeCtrl = this.element.find("#rateDivisionOffice").data("kendoComboBox");
        $scope.rateDivisionOfficeCtrl.bind("dataBound", function () {
            if (this.dataSource.data().length > 0) {
                if ($scope.currentRateOfficeID !== null) {
                    this.select(function (dataItem) {
                        return dataItem.OfficeID === $scope.currentRateOfficeID;
                    });
                }
            }
        });
        $scope.rateDivisionOfficeCtrl.unbind('change');
        $('#rateDivision').data("kendoComboBox").list.width("auto");


        $scope.rateDivisionOfficeCtrl.bind('change', function (e) {
            if (typeof $scope.rateDivisionOfficeCtrl.selectedIndex === 'undefined' || $scope.rateDivisionOfficeCtrl.selectedIndex === -1 || $scope.rateDivisionOfficeCtrl.value() === "") {
                $scope.rateDivisionOfficeCtrl.selectedIndex = -1;
                $scope.rateDivisionOfficeCtrl.value("");
            }
        });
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

        $scope.rateDivisionCtrl.setDataSource(sourceDivision);
        $scope.rateDivisionCtrl.bind('change', $scope.rateDivisionComboBoxChange);
        $scope.rateLOBCtrl = this.element.find("#rateLOB").data("kendoComboBox");
        var divisionid = $('#rateDivision').data("kendoComboBox").value();
        var sourceLOB = {
            transport: {
                read: {
                    url: lawfirmLOBAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        iMatterId: -1,
                        iDivisionId: -1
                    }
                }
            }
        };

        $scope.rateLOBCtrl.setDataSource(sourceLOB);

        $scope.rateLOBCtrl.unbind('change');
        $scope.rateLOBCtrl.bind('change', function (e) {
            if (typeof $scope.rateLOBCtrl.selectedIndex === 'undefined' || $scope.rateLOBCtrl.selectedIndex === -1 || $scope.rateLOBCtrl.value() === "") {
                $scope.rateLOBCtrl.selectedIndex = -1;
                $scope.rateLOBCtrl.value("");
            }
        });

        $scope.rateLOBTypeCtrl = this.element.find("#rateLOBType").data("kendoComboBox");
        var sourceLOBTypeCodes = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmLOBTypeCodesAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({
                                "LawFirmLOBTypeId": "0", "LawFirmLOBTypeDesc": "No Selection"
                            });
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

        $scope.rateTKCatCodeCtrl = this.element.find("#rateTKCategoryCode").data("kendoComboBox");

        var sourceTKCatCode = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmTKCatCodeAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId
                        },
                        dataType: "json",
                        success: function (result) {
                            if ($scope.ParentCompanyName.toUpperCase().indexOf("INTACT") >= 0) {
                                var removeIndex = result.map(function (item) { return item.TimekeeperCategoryCode; }).indexOf('UNSPE');
                                result.splice(removeIndex, 1);
                                removeIndex = result.map(function (item) { return item.TimekeeperCategoryCode; }).indexOf('ESI M');
                                result.splice(removeIndex, 1);
                            }
                            result.unshift({ "TimekeeperCategoryCode": "", "TimekeeperCategoryDesc": "No Selection" });
                            options.success(result);
                        }
                    });
                }
            }
        };
        $scope.rateTKCatCodeCtrl.unbind('change');
        $scope.rateTKCatCodeCtrl.bind('change', function (e) {
            if (typeof $scope.rateTKCatCodeCtrl.selectedIndex === 'undefined' || $scope.rateTKCatCodeCtrl.selectedIndex === -1 || $scope.rateTKCatCodeCtrl.value() === "") {
                $scope.rateTKCatCodeCtrl.selectedIndex = -1;
                $scope.rateTKCatCodeCtrl.value("");
            }
        });
        $scope.rateTKCatCodeCtrl.setDataSource(sourceTKCatCode);

        $scope.rateTKCatCodeCtrl.bind('select', $scope.rateTKCatCodeComboBoxChange);
        //$scope.rateTKCatCodeCtrl.dataSource.insert(0, {
        //    TimekeeperCategoryDesc: "None", TimekeeperCategoryCode: "0"
        //});
        //$scope.rateTKCatCodeCtrl.select(0);
        if ($scope.setTKFromModel) {
            $scope.setTKFromModel = false;
            $('.edit-buttons').css("margin-top", "40px");

            $scope.currentOfficeID = $scope.previousTKModel.FirmOfficeId;
            $scope.currentEmployeeID = $scope.previousTKModel.EmployeeID;
            $scope.currentRateDivisionID = $scope.previousTKModel.DivisionID;
            $scope.currentRateOfficeID = $scope.previousTKModel.DivisionOfficeID;
        }
    }
    $scope.listViewLOBAddButtonClick = function () {
        $scope.showLOBGrid = false;
        $scope.listViewLOB.add($scope.listViewLOB.element.children().first());
    }

    var formData;
    $scope.listViewLFDocsAddButtonClick = function () {
        $scope.files = null;
        $scope.showLFDocsGrid = false;
        formData = new FormData();
        $scope.listViewlfDocs.add($scope.listViewlfDocs.element.children().first());
    }


    $scope.LFDocListViewOnEdit = function (event) {
        this.element.find("#btnlfDocSave").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var lfDocValidator = $("#frmLFDocs").kendoValidator({
                rules: {
                    DocumentNameRule: function (input) {
                        var isValid = true;
                        var documentNameVal = $("#DocumentName_" + $scope.RowUId).val();
                        if (input.is("[id=DocumentName_" + $scope.RowUId + "]")) {
                            if (typeof documentNameVal == null || documentNameVal == "")
                                isValid = false;
                        }
                        return isValid;
                    },
                    DescriptionRule: function (input) {
                        var isValid = true;
                        var descriptionVal = $("#FileDescription_" + $scope.RowUId).val();
                        if (input.is("[id=FileDescription_" + $scope.RowUId + "]")) {
                            if (typeof descriptionVal == null || descriptionVal == "")
                                isValid = false;
                        }
                        return isValid;
                    },
                    fileRule: function (file) {
                        var isValid = true;
                        var fileVal = $("#filesLFDocs_" + $scope.RowUId).val();
                        if (file.is("[id=filesLFDocs_" + $scope.RowUId + "]")) {
                            if ($scope.files == null) {
                                isValid = false;
                                $("#filesLFDocs_" + $scope.RowUId).attr('validationMessage', $scope.Labels.FileReq);
                            }
                        }
                        return isValid;
                    },
                    AuthoredDateRule: function (input) {
                        var isValid = true;
                        var authoredDateVal = $("#AuthoredDate_" + $scope.RowUId).val();
                        if (input.is("[id=AuthoredDate_" + $scope.RowUId + "]")) {
                            if (typeof authoredDateVal == null || authoredDateVal == "")
                                isValid = false;
                        }
                        return isValid;
                    },
                    AuthorByRule: function (input) {
                        var isValid = true;
                        var authorByVal = $("#AuthorBy_" + $scope.RowUId).val();
                        if (input.is("[id=AuthorBy_" + $scope.RowUId + "]")) {
                            if (typeof authorByVal == null || authorByVal == "")
                                isValid = false;
                        }
                        return isValid;
                    },
                    KeywordsRule: function (input) {
                        var isValid = true;
                        var keywordsVal = $("#Keywords_" + $scope.RowUId).val();
                        if (input.is("[id=Keywords_" + $scope.RowUId + "]")) {
                            if (typeof keywordsVal == null || keywordsVal == "")
                                isValid = false;
                        }
                        return isValid;
                    }
                },
                messages: {
                    DocumentNameRule: $scope.Labels.DocumentNameReq,
                    DescriptionRule: $scope.Labels.DescriptionReq,
                    fileRule: $scope.Labels.FileReq,
                    AuthoredDateRule: $scope.Labels.AuthorDateReq,
                    AuthorByRule: $scope.Labels.AuthorByReq,
                    KeywordsRule: $scope.Labels.KeywordsReq
                }
            }).data("kendoValidator");
            if (lfDocValidator.validate()) {
                $scope.SaveLawfirmDocuments();
            }
        });
    }


    $scope.LOBListViewOnCancel = function (event) {
        event.preventDefault();
        $scope.showLOBGrid = true;
        $scope.listViewLOB.dataSource.data([{}]);
        $scope.SetLawfirmDetailLOBInfoSource();
    }
    $scope.LOBListViewOnEdit = function (event) {
        $scope.listViewLOB = this;
        $scope.LOBDivisionComboBox = this.element.find("#LOBDivisionComboBox").data("kendoComboBox");
        $scope.LOBDescComboBox = this.element.find("#LOBDescComboBox").data("kendoComboBox");
        $scope.LOBTypeComboBox = this.element.find("#LOBTypeComboBox").data("kendoComboBox");
        var sourceLOBDivisionCodes = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmAPI,
                        data: {
                            envID: localStorageService.get("userProfileData").EnvId,
                            companyID: localStorageService.get("userProfileData").CompanyId,
                            companyCode: 'D',
                            empCode: -1
                        },
                        dataType: "json",
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            result.unshift({
                                "LawFirmID": "0", "LawFirm": "No Selection"
                            });
                            options.success(result);
                        },
                        error: function (result) {
                            localStorageService.add("cDirty", 'false');
                            options.error(result);
                        }
                    });
                }
            }
        };
        var sourceLOBDescCodes = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmLOBAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            iMatterId: -1,
                            iDivisionId: -1
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({
                                "LineOfBusinessCode": "0", "LineOfBusinessDesc": "No Selection"
                            });
                            options.success(result);
                        }
                    });
                }
            }
        };
        var sourceLOBTypeCodes = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmLOBTypeCodesAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({
                                "LawFirmLOBTypeId": "0", "LawFirmLOBTypeDesc": "No Selection"
                            });
                            options.success(result);
                        }
                    });
                }
            }
        };

        $scope.LOBDivisionComboBox.setDataSource(sourceLOBDivisionCodes);
        $scope.LOBDescComboBox.setDataSource(sourceLOBDescCodes);
        $scope.LOBTypeComboBox.setDataSource(sourceLOBTypeCodes);

        $scope.LOBDivisionComboBox.bind("change", $scope.LOBDivisionComboBoxChange);
        $scope.LOBDescComboBox.bind("change", $scope.LOBDescComboBoxChange);
        $scope.LOBTypeComboBox.bind("change", $scope.LOBTypeComboBoxChange);

        $scope.LOBDivisionComboBox.bind("dataBound", $scope.LOBDivisionComboBoxDataBound);
        $scope.LOBDescComboBox.bind("dataBound", $scope.LOBDescComboBoxDataBound);
        $scope.LOBTypeComboBox.bind("dataBound", $scope.LOBTypeComboBoxDataBound);

        this.element.find(".k-update-button").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            //var validator = $(".LOB-details").kendoValidator().data("kendoValidator");
            var validator = $(".LOB-details").kendoValidator({
                rules: {
                    selectionDivRequired: function (input) {
                        if ((input.is("[name='LOBDivisionComboBox']") || input.is("[name='LOBDivisionComboBox']")) && input[0].value === "") {
                            return false;
                        }
                        return true;
                    },
                    selectionLOBRequired: function (input) {
                        if ((input.is("[name='LOBDescComboBox']") || input.is("[name='LOBDescComboBox']")) && input[0].value === "") {
                            return false;
                        }
                        return true;
                    },
                    selectionLOBTypeRequired: function (input) {
                        if ((input.is("[name='LOBTypeComboBox']") || input.is("[name='LOBTypeComboBox']")) && input[0].value === "") {
                            return false;
                        }
                        return true;
                    }
                },
                messages: {
                    selectionDivRequired: "Division is required",
                    selectionLOBRequired: "LOB is required",
                    selectionLOBTypeRequired: "LOB Type is required"
                }

            }).data("kendoValidator");

            if (validator === null || !$scope.showGrid) {
            } else if (validator.validate()) {
                $scope.listViewLOB.dataSource.sync();
            }
        });
        this.element.find(".k-cancel-button").unbind('click');
        this.element.find(".k-cancel-button").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-cancel-button").click();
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

    }

    $scope.LOBDivisionComboBoxChange = function (e) {
        $scope.lawfirmDetailLOBListViewSource.at(0).CompanyName = $scope.LOBDivisionComboBox.dataItem().LawFirm;
        $scope.lawfirmDetailLOBListViewSource.at(0).DivisionId = $scope.LOBDivisionComboBox.dataItem().LawFirmID;
        $scope.lawfirmDetailLOBListViewSource.at(0).dirty = true;
    }

    $scope.LOBDescComboBoxChange = function (e) {
        $scope.lawfirmDetailLOBListViewSource.at(0).LineOfBusinessDesc = $scope.LOBDescComboBox.dataItem().LineOfBusinessDesc;
        $scope.lawfirmDetailLOBListViewSource.at(0).LineOfBusinessCd = $scope.LOBDescComboBox.dataItem().LineOfBusinessCode;
        $scope.lawfirmDetailLOBListViewSource.at(0).dirty = true;
    }

    $scope.LOBTypeComboBoxChange = function (e) {
        $scope.lawfirmDetailLOBListViewSource.at(0).LawFirmLobTypeDesc = $scope.LOBTypeComboBox.dataItem().LawFirmLOBTypeDesc;
        $scope.lawfirmDetailLOBListViewSource.at(0).LawFirmLobTypeId = $scope.LOBTypeComboBox.dataItem().LawFirmLOBTypeId;
        $scope.lawfirmDetailLOBListViewSource.at(0).dirty = true;
    }

    $scope.LOBDivisionComboBoxDataBound = function (e) {
        if ($scope.LOBListViewOnUpdate && typeof $scope.lawfirmDetailLOBListViewSource.at(0).DivisionId !== 'undefined') {
            $scope.LOBDivisionComboBox.select(function (dataItem) {
                return dataItem.LawFirmID === $scope.lawfirmDetailLOBListViewSource.at(0).DivisionId;
            });
        }
    }

    $scope.LOBDescComboBoxDataBound = function (e) {
        if ($scope.LOBListViewOnUpdate && typeof $scope.lawfirmDetailLOBListViewSource.at(0).LineOfBusinessCd !== 'undefined') {
            $scope.LOBDescComboBox.select(function (dataItem) {
                return dataItem.LineOfBusinessCode === $scope.lawfirmDetailLOBListViewSource.at(0).LineOfBusinessCd;
            });
        }
    }

    $scope.LOBTypeComboBoxDataBound = function (e) {
        if ($scope.LOBListViewOnUpdate && typeof $scope.lawfirmDetailLOBListViewSource.at(0).LawFirmLobTypeId !== 'undefined') {
            $scope.LOBTypeComboBox.select(function (dataItem) {
                return dataItem.LawFirmLOBTypeId === $scope.lawfirmDetailLOBListViewSource.at(0).LawFirmLobTypeId.toString();
            });
        }
    }


    $scope.sourceContacts1 = new kendo.data.DataSource({
        transport: {
            read: {
                url: GetPracticeAreasAPI,
            }
        }
    });

    $scope.employeeListViewOnEdit = function (event) {
        $scope.currentEmployee = this.dataSource.at(0).EmployeeID;
        $scope.multiselect = this.dataSource.at(0).EmployeeID;
        bindEmployeePracticeMultiSelectControl($scope.multiselect);
        $scope.searchSelectedValues = [];
        PracticeID = this.dataSource.at(0).EmpPraticeAreaID
        var str = PracticeID.replace(/^[,\s]+|[,\s]+$/g, '');
        $scope.PracticeIDSplit = str.split(',');
        angular.forEach($scope.PracticeIDSplit, function (value, key) {
            $scope.searchSelectedValues.push(value);
        });
        $("#" + $scope.multiselect).data("kendoMultiSelect").value($scope.searchSelectedValues);
        var logonStatusVal = $('#LoginStatusCode').data("kendoComboBox").value();
        if (logonStatusVal === "A") {
            document.getElementById('UserID').setAttribute('required', 'required');
            $scope.varADLS_LFValidMsg = "";
        }
        else {
            document.getElementById('UserID').removeAttribute('required');
            if ($scope.disableLawfirm) {
                $scope.varADLS_LFValidMsg = $scope.Labels.ADLS_LFValidMsg;
            }
        }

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
            //document.getElementById('BarAdmittanceDate').setAttribute('required', 'required');
        }
        else {
            $scope.IsBarAdmittanceDate = false;
            $scope.RequiredFields.BarAdmittanceDate = false;
            $scope.IsYearsOfExperience = false;
            $scope.RequiredFields.YearsOfExperience = false;
            //document.getElementById('BarAdmittanceDate').removeAttribute('required');
        }
        $scope.pCompanyID = $("#employeeLawFirmComboBox").val();

        $scope.AddTkRatesChecked = false;
        this.element.find("#AddTkRates").unbind('click');
        this.element.find("#AddTkRates").bind('click', function (event) {
            if ($("#AddTkRates")[0].checked) {
                $scope.AddTkRatesChecked = true;
                $scope.checkboxModel.AddTkRates = true;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
            else {
                $scope.AddTkRatesChecked = false;
                $scope.checkboxModel.AddTkRates = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        });

        this.element.find("#EmpStatusA").unbind('click');
        this.element.find("#EmpStatusA").bind('click', function (event) {
            $scope.EmpStatus = 'A';
            $("#AddTkRates").prop("disabled", false).removeClass("k-state-disabled");
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        });

        this.element.find("#EmpStatusI").unbind('click');
        this.element.find("#EmpStatusI").bind('click', function (event) {
            $scope.EmpStatus = 'I';
            $("#AddTkRates").prop("disabled", true).addClass("k-state-disabled");
            $("#AddTkRates")[0].checked = false;
            $scope.AddTkRatesChecked = false;
            $scope.checkboxModel.AddTkRates = false;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        });
        this.element.find("#YearsOfExperience").kendoNumericTextBox({
            format: "n2",
            min: 0,
            spinners: false
        });
        this.element.find("#empUpdate").unbind('click');
        this.element.find("#empUpdate").bind('click', function (event) {
            //if (localStorageService.get("cDirty") == 'false') {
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
                        else { return true; }
                    },
                    //kamini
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
                            if ((input.is("[name='YearsOfExperience']")) && UserGroupVal1 === 'TIMEKEEPER' && input[0].value <= "0") {
                                return false;
                            }

                            return true;
                        }
                        else { return true; }
                    },
                    ddlEmployeeGendervalidation: function (input) {
                        if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {

                            if (input.is("[name='EmployeeGender']")) {

                            }
                            if (input.is("[name='EmployeeGender']") && ($("#EmployeeGender_" + $scope.currentEmployee).data("kendoComboBox").text() || '') == "") {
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
                            if (input.is("[name='EmployeeEthnicity']") && ($("#EmployeeEthnicity_" + $scope.currentEmployee).data("kendoComboBox").text() || '') == "") {
                                return false;
                            }
                        }

                        return true;
                    },
                    ddlEmployeeddlOtherTkitemsvalidation: function (input) {
                        if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                            if (input.is("[name='ddlOtherTkitems']")) {
                            }

                            if (input.is("[name='ddlOtherTkitems']") && ($("#ddlOtherTkitems_" + $scope.currentEmployee).data("kendoMultiSelect").value().length == 0)) {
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
                    YearsOfExperienceValidation: "Years Of Experience should be greater than zero",
                    ddlEmployeeGendervalidation: "Selection Required",
                    ddlEmployeeEthnicityvalidation: "Selection Required",
                    ddlEmployeeddlOtherTkitemsvalidation: "Selection Required",
                }
            }).data("kendoValidator");
            if (validator === null || !$scope.showGrid) {
                validator = $("#addEmployeeListView").kendoValidator({
                    rules: {
                        selectionRequired: function (input) {
                            if ((input.is("[name='employeeLawFirmComboBox']") || input.is("[name='employeeOfficeComboBox']")) && input[0].value === "") {
                                return false;
                            }

                            return true;
                        },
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
                            else { return true; }
                        },
                        //kamini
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
                                if ((input.is("[name='YearsOfExperience']")) && UserGroupVal1 === 'TIMEKEEPER' && input[0].value <= "0") {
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
                                if (input.is("[name='ddlOtherTkitems']")) {
                                }

                                if (input.is("[name='ddlOtherTkitems']") && ($("#ddlOtherTkitems_null").data("kendoMultiSelect").value().length == 0)) {
                                    return false;
                                }
                            }
                            return true;
                        }
                    },
                    messages: {
                        dateValidation: "Invalid date format",
                        dateSelectionRequired: "Selection required",
                        dateMaxValidation: "Date should not be greater than today's date",
                        YearsOfExperienceValidation: "Years Of Experience should be greater than zero",
                        ddlEmployeeGendervalidation: "Selection Required",
                        ddlEmployeeEthnicityvalidation: "Selection Required",
                        ddlEmployeeddlOtherTkitemsvalidation: "Selection Required",
                    }

                }).data("kendoValidator");
                if (validator.validate()) {
                    $scope.employeeDetailCompanySourceNew.sync();
                }
            } else if (validator.validate()) {
                $scope.listViewEmployee.dataSource.sync();
            }
            //}

        });

        this.element.find("#empCancel").unbind('click');
        this.element.find("#empCancel").bind('click', function (event) {
            //localStorageService.add("cDirty", 'false');
            //$('#Practiceitems').data("kendoMultiSelect").value([]);
            //$('#EmployeePracticeHeader').prop("checked", false);
            //$('#Practiceitems_listbox').find("li").each(function () {
            //    if ($(this).find("input").is(":checked") == true)
            //        $(this).find("input").removeAttr('checked');
            //});
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-cancel-button").click();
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
        //$scope.checkboxModel.AddTkRates = false;

        //panelBar.select(panelBar.element.children("li")[0]);
        //var item = panelBar.select();

        //if (item.hasClass("k-state-active")) {
        //    panelBar.collapse(item);
        //}
        $scope.closeFilter();
        $scope.listViewEmployee = this;

        if (this.element.find("#EmpStatusA")[0].checked) {
            $("#AddTkRates").prop("disabled", false).removeClass("k-state-disabled");
            $scope.statusInitialValueOnLawFirmEdit = 'A';
        }
        else if (this.element.find("#EmpStatusI")[0].checked) {
            $("#AddTkRates").prop("disabled", true).addClass("k-state-disabled");
            $scope.statusInitialValueOnLawFirmEdit = 'I';
            $scope.checkboxModel.AddTkRates = false;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }
        else
            $scope.statusInitialValueOnLawFirmEdit = false;

        var userGroupCodeCtrl = this.element.find(".UserGroupCode").find("select").data("kendoComboBox");
        var logonStatusCtrl = this.element.find(".LoginStatusCode").find("select").data("kendoComboBox");
        this.element.find(".UserGroupCode").bind("focus", function () {
            userGroupCodeCtrl.open();
        });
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

        logonStatusCtrl.bind("change", $scope.LoginStatusCodeComboBoxChange);

        var companyTypeCode = $scope.showGrid
            ? $scope.lawfirmDetailCompanySource.at(0).CompanyTypeCode
            : "L";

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
                        UserGroupID: {
                            type: "string"
                        },
                        UserGroup: {
                            type: "string"
                        },
                        UserGroupCombo: {
                            type: "string"
                        }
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

        userGroupCodeCtrl.bind('change', userGroupComboClear);

        $('#UserGroupCode').data("kendoComboBox").list.width("auto");

        function userGroupComboClear(e) {
            if (this.value() && this.selectedIndex == -1) {
                userGroupCodeCtrl.value('');
            }
            if (this.value() == 'TIMEKEEPER') {
                if ($scope.isBarAdmittanceInd) {
                    $scope.IsBarAdmittanceDate = true;
                    $scope.RequiredFields.BarAdmittanceDate = true;
                }
                if ($scope.IsYearsOfExperienceInd) {
                    $scope.IsYearsOfExperience = true;
                    $scope.RequiredFields.YearsOfExperience = true;
                }
                //document.getElementById('BarAdmittanceDate').setAttribute('required', 'required');
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
            else {
                $scope.IsBarAdmittanceDate = false;
                $scope.RequiredFields.BarAdmittanceDate = false;
                $scope.IsYearsOfExperience = false;
                $scope.RequiredFields.YearsOfExperience = false;
                // document.getElementById('BarAdmittanceDate').removeAttribute('required');
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }

        var userGroupCodeVal = this.dataSource.at(0).UserGroupCode;
        userGroupCodeCtrl.bind('dataBound', function () {
            userGroupCodeCtrl.select(function (dataItem) {
                return dataItem.UserGroupID === userGroupCodeVal;
            });
        });

        //Set selected value in 'Culture' comboBox with the value from datasource
        var cultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        this.element.find(".culture").bind("focus", function () {
            cultureCtrl.open();
        });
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
            $scope.currentPrimaryContact = $scope.lawfirmDetailOfficeSource.at(0).PrimaryContact;
            $scope.employeeContact = $scope.lawfirmDetailEmployeeSource.at(0).FirstName + " " + $scope.lawfirmDetailEmployeeSource.at(0).MidInitial + " " + $scope.lawfirmDetailEmployeeSource.at(0).LastName;

            var officeIDCtrl = this.element.find(".OfficeID").find("select").data("kendoComboBox");

            var sourceOffice = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: lawfirmOfficeAPI,
                        data: {
                            EnvID: localStorageService.get("userProfileData").EnvId,
                            DivID: $scope.selectedRow.LawFirmID,
                            EmpCode: $scope.selectedRow.EmployeeID
                        }
                    }
                }
            });
            officeIDCtrl.setDataSource(sourceOffice);
            officeIDCtrl.bind('change', officeComboClear);

            officeIDCtrl.bind('dataBound', function () {
                officeIDCtrl.select(function (dataItem) {
                    return dataItem.OfficeID === $scope.selectedRow.OfficeID;
                });
            });
        } else {
            var officeIDCtrl = this.element.find(".OfficeID").find("select").data("kendoComboBox");
            officeIDCtrl.value("empty");

            //$scope.EmployeeStatusCtrl = this.element.find("#EmpStatus");
            //$scope.EmployeeStatusCtrl.val('A');
            //event.model.EmpStatus = 'A';
            //this.dataSource.at(0).EmpStatus = 'A';
            //$scope.EmployeeStatusCtrl.refresh();
            //$scope.$apply();



            $scope.EmployeeLawFirmCtrl = this.element.find("#employeeLawFirmComboBox").data("kendoComboBox");
            $scope.EmployeeOfficeCtrl = this.element.find('#employeeOfficeComboBox').data("kendoComboBox");

            $scope.EmployeeLawFirmCtrl.unbind("dataBound");
            $scope.EmployeeLawFirmCtrl.bind("dataBound", $scope.divisionCtrlDataBound);
            $scope.EmployeeLawFirmCtrl.unbind('change');
            $scope.EmployeeLawFirmCtrl.bind('change', $scope.EmployeeLawFirmComboBoxChange);
            $('#employeeLawFirmComboBox').data("kendoComboBox").list.width("auto");


            $scope.EmployeeOfficeCtrl.unbind('change');
            $scope.EmployeeOfficeCtrl.bind('change', function (e) {
                if (typeof $scope.EmployeeOfficeCtrl.selectedIndex === 'undefined' || $scope.EmployeeOfficeCtrl.selectedIndex === -1 || $scope.EmployeeOfficeCtrl.value() === "") {
                    $scope.EmployeeOfficeCtrl.selectedIndex = -1;
                    $scope.EmployeeOfficeCtrl.value("");
                }

                $scope.currentPrimaryContact = $scope.EmployeeOfficeCtrl.dataItem().PrimaryContact;
            });
            var cultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
            cultureCtrl.unbind('change');
            cultureCtrl.bind('change', function (e) {
                if (typeof cultureCtrl.selectedIndex === 'undefined' || cultureCtrl.selectedIndex === -1 || cultureCtrl.value() === "") {
                    cultureCtrl.selectedIndex = -1;
                    cultureCtrl.value("");
                }
            });
        }

        //Set selected value in 'Culture' comboBox with the value from datasource
        $scope.EmployeeCultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        var cultureVal = (this.dataSource.at(0).Culture === "") ? 'en-US' : this.dataSource.at(0).Culture;
        $scope.EmployeeCultureCtrl.select(function (dataItem) {
            return dataItem.Culture === cultureVal;
        });

        $scope.EmployeeCultureCtrl.bind('select', $scope.CultureComboBoxOnSelect);

        //setTimeout(function () { $(window).trigger('resize'); });
        //$scope.sourceContacts1 = new kendo.data.DataSource({
        //      transport: {
        //          read: {
        //              url: GetPracticeAreasAPI,
        //          }
        //      }
        //});    
        // $scope.EmployeePracticeCtrl = $('#Practiceitems').data('kendoMultiSelect');
        // $scope.EmployeePracticeCtrl = this.element.find("#Practiceitems").find("select").data("kendoMultiSelect");

        //        $scope.EmployeePracticeCtrl.setDataSource($scope.sourceContacts1);
        //if (typeof $scope.lawfirmDetailEmployeeSource !== 'undefined' && typeof $scope.lawfirmDetailEmployeeSource.at(0) !== 'undefined') {
        //    var emp = $scope.lawfirmDetailEmployeeSource.at(0).EmpPraticeAreaID;         
        //}
        var lawfirmId = "";
        if ($scope.disableLawfirm) {
            lawfirmId = parseInt(localStorageService.get("userProfileData").CompanyId);
        }
        if (typeof lawfirmId !== 'undefined') {
            var emplLawFirmCtrl = $scope.addEmployeeListView.element.find("#employeeLawFirmComboBox").data("kendoComboBox");
            if (emplLawFirmCtrl != null) {
                emplLawFirmCtrl.unbind('dataBound');
                emplLawFirmCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.LawFirmID === lawfirmId;
                    });
                    this.trigger("change");
                    if (typeof emplOfficeCtrl !== 'undefined') {
                        emplOfficeCtrl.dataSource.read();
                    }
                });
            }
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

        // Bind Gender Dropdown
        $scope.sourceGender = new kendo.data.DataSource({
            transport: {
                read: {
                    url: GetGenderAPI,
                    data: { iEnvID: localStorageService.get("userProfileData").EnvId }
                }
            }
        });
        $scope.EmployeeGenderCtrl = this.element.find(".EmployeeGender").find("select").data("kendoComboBox");
        $('#EmployeeGender_' + this.dataSource.at(0).EmployeeID).data("kendoComboBox").list.width("auto");

        // $scope.EmployeeGenderCtrl.setDataSource(sourceGender);
        if (typeof $scope.lawfirmDetailEmployeeSource !== 'undefined' && typeof $scope.lawfirmDetailEmployeeSource.at(0) !== 'undefined' && this.dataSource.at(0).EmpGenderID > 0) {
            $('#EmployeeGender_' + this.dataSource.at(0).EmployeeID).data("kendoComboBox").value(this.dataSource.at(0).EmpGenderID);
        }

        //$('#EmployeeGender').data("kendoComboBox").bind('change', function (e) {
        //    debugger;

        //});

        // Bind Ethnicity Dropdrown
        var sourceEthnicity = new kendo.data.DataSource({
            transport: {
                read: {
                    url: GetEthnicityAPI,
                    data: { iEnvID: localStorageService.get("userProfileData").EnvId }
                }
            }
        });
        $scope.EmployeeEthnicityCtrl = this.element.find(".EmployeeEthnicity").find("select").data("kendoComboBox");
        $('#EmployeeEthnicity_' + this.dataSource.at(0).EmployeeID).data("kendoComboBox").list.width("auto");

        $scope.EmployeeEthnicityCtrl.setDataSource(sourceEthnicity);
        if (typeof $scope.lawfirmDetailEmployeeSource !== 'undefined' && typeof $scope.lawfirmDetailEmployeeSource.at(0) !== 'undefined' && this.dataSource.at(0).EmpEthnicityID > 0) {
            $('#EmployeeEthnicity_' + this.dataSource.at(0).EmployeeID).data("kendoComboBox").value(this.dataSource.at(0).EmpEthnicityID);
        }

        // Bind Other Timekeeper Identifier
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
        $("#ddlOtherTkitems_" + this.dataSource.at(0).EmployeeID).kendoMultiSelect({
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
            // headerTemplate: "<div><input type='checkbox' id='divisionHeader'><label> Select All</label></div>",
            autoClose: false,
            // value: $scope.searchSelectedValues.listFirms,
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


        angular.forEach(this.dataSource.at(0).EmpOtherTkData, function (value, key) {
            $scope.searchSelectedValues.push(value.EmpOtherTkID);
        });

        $('#ddlOtherTkitems_' + this.dataSource.at(0).EmployeeID).data('kendoMultiSelect').value($scope.searchSelectedValues);

        $scope.checkboxModel.AddTkRates = false;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        //$scope.checkboxModel.AddTkRates = true;
    };

    function officeComboClear(e) {
        if (this.value() && this.selectedIndex == -1) {
            officeIDCtrl.value('');
        }
    }

    $scope.LoginStatusCodeComboBoxChange = function (e) {
        var logonStatusVal = $('#LoginStatusCode').data("kendoComboBox").value();
        if (logonStatusVal === "A") {
            if (($scope.ParentCompanyName.toUpperCase().indexOf("MCIC") >= 0) && (($scope.currentCompanyTypeCode != 'D') || ($scope.currentUserGroupCode != 'ADMINISTRATOR'))) {
                $scope.ISLoginDetails = true;
            }
            else {
                document.getElementById('UserID').removeAttribute('readonly');
                $("#UserID_validationMessage").show();
                document.getElementById('UserID').setAttribute('required', 'required');
            }
        }
        else {
            if ($scope.multiselect == null) {
                $('#UserID').val('');
            }
            document.getElementById('UserID').removeAttribute('required');
            //document.getElementById("UserID_validationMessage").style.display = "none";
            $("#UserID_validationMessage").hide();
            document.getElementById('UserID').setAttribute('readonly', true);
        }
        localStorageService.add("logonStatusVal", logonStatusVal);
    }

    $scope.lawFirmListViewClosing = function (e) {
        $scope.melissaAddressCount = 0;
        if (!$scope.preventSearchFromShowing) {
            $scope.ToggleActiveButtons();
            //  $scope.ExpandSearchPanel();
        }
        $scope.showNewLawFirm = false;
        $scope.showNewOffice = false;
        $scope.showNewEmployee = false;
        $scope.isExpandedRow = false;
        $scope.showNewRate = false;
        $scope.showGrid = true;
        $scope.theGrid.refresh();
        $scope.currentOfficeID = null;
        $scope.currentEmployeeID = null;
        if (e != undefined && e.sender.element[0].id == 'addRateListView') {
            $scope.loadGrid();
        }
        //$scope.$apply();
    }

    $scope.addLawFirmListViewDataBound = function (e) {
        if (e.sender.dataSource.total() > 0) {
            $scope.showGrid = false;
        }
    }

    $scope.PayTypeComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).PayType = e.item.text();
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.CultureComboBoxOnSelect = function (e) {
        if ($scope.lawfirmDetailCompanyDataSource != undefined && e.sender.element[0].id != "ctrlEECulture") {
            $scope.lawfirmDetailCompanyDataSource.at(0).Culture = this.dataItem(e.item.index()).Culture;
            $scope.lawfirmDetailCompanyDataSource.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
        }
        else if ($scope.showNewEmployee) {
            $scope.employeeDetailCompanySourceNew.at(0).Culture = this.dataItem(e.item.index()).Culture;
            $scope.employeeDetailCompanySourceNew.at(0).LocaleId = this.dataItem(e.item.index()).CultureID;
            $scope.employeeDetailCompanySourceNew.at(0).dirty = true;
        } else if (!$scope.showNewEmployee) {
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
            $scope.countryCtrl.selectedIndex = -1;
            $scope.countryCtrl.value("");
            //$scope.stateCtrl.setDataSource([]);
            //$scope.stateCtrl.dataSource.insert(0, {
            //    State: "Must Select Country First", StateId: "0"
            //});
            //$scope.stateCtrl.select(0);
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

    $scope.ToggleActiveButtons = function (id) {
        switch (id) {
            case '#addLawfirmBtn':
                $("#addLawfirmBtn").addClass('active');
                $("#addOfficeBtn").removeClass('active');
                $("#addEmployeeBtn").removeClass('active');
                $("#addRateBtn").removeClass('active');
                break;
            case '#addOfficeBtn':
                $("#addLawfirmBtn").removeClass('active');
                $("#addOfficeBtn").addClass('active');
                $("#addEmployeeBtn").removeClass('active');
                $("#addRateBtn").removeClass('active');
                break;
            case '#addEmployeeBtn':
                $("#addLawfirmBtn").removeClass('active');
                $("#addOfficeBtn").removeClass('active');
                $("#addEmployeeBtn").addClass('active');
                $("#addRateBtn").removeClass('active');
                break;
            case '#addRateBtn':
                $("#addLawfirmBtn").removeClass('active');
                $("#addOfficeBtn").removeClass('active');
                $("#addEmployeeBtn").removeClass('active');
                $("#addRateBtn").addClass('active');
                break;
            default:
                $("#addLawfirmBtn").removeClass('active');
                $("#addOfficeBtn").removeClass('active');
                $("#addEmployeeBtn").removeClass('active');
                $("#addRateBtn").removeClass('active');
                break;
        }
    }
    function fnaddLawfirm() {
        $scope.showNewRate = false;
        $scope.showNewOffice = false;
        $scope.showNewEmployee = false;
        $scope.showNewLawFirm = true;
        $scope.isExpandedRow = false;
        $scope.ToggleActiveButtons("#addLawfirmBtn");
        $scope.preventSearchFromShowing = true;
        $scope.addLawfirmListView = $("#addLawfirmListView").data("kendoListView");
        $scope.addLawfirmListView.unbind("dataBound");
        $scope.addLawfirmListView.unbind("edit");
        $scope.addLawfirmListView.unbind("cancel");
        $scope.addLawfirmListView.bind("dataBound", $scope.addLawFirmListViewDataBound);
        $scope.addLawfirmListView.bind("edit", $scope.lawFirmListViewOnEdit);
        $scope.addLawfirmListView.bind("cancel", $scope.lawFirmListViewClosing);
        $scope.checkboxModel.AddAnotherLawFirm = false;
        $scope.checkboxModel.AddLawFirmOffice = true;
        $scope.addLawfirmListView.remove($scope.addLawfirmListView.element.children().first());
        setTimeout(function () {
            $scope.addLawfirmListView.add();
            $scope.addLawfirmListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            $scope.preventSearchFromShowing = false;
            $scope.addLawfirmListView.element.find(".edit-buttons")
            $("#StatusA").prop("checked", true);
            $("#AddLawFirmOffice").prop("checked", true);
            $('#LFAddAnotherLF').text($scope.Labels.TemplateAddAnotherLF);
        }, 100);
    }

    $scope.addLawfirm = function () {
        //localStorageService.add("cDirty", 'false');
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
                            fnaddLawfirm();
                            SetFocus('LawFirmName', 500, 1);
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
            fnaddLawfirm();
            SetFocus('LawFirmName', 500, 1);
        }

        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();
    }

    function fnaddOffice(lawfirm, addr1, city, postalCode, countryCode, stateCode, $event, addr2, addr3) {
        if ($event)
            $event.preventDefault();
        if ($scope.disableLawfirm) {
            lawfirmId = parseInt(localStorageService.get("userProfileData").CompanyId);
        }
        else {
            lawfirmId = parseInt(localStorageService.get("NewLFID"));
            localStorageService.add("NewLFID", "");
        }

        //  $scope.cleanUpAfterAddLawfirm();
        $scope.showNewLawFirm = false;
        $scope.showNewOffice = true;
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        $scope.isExpandedRow = false;
        $scope.ToggleActiveButtons("#addOfficeBtn");
        $scope.preventSearchFromShowing = true;
        $scope.addOfficeListView = $("#addOfficeListView").data("kendoListView");
        $scope.addOfficeListView.unbind("dataBound");
        $scope.addOfficeListView.unbind("edit");
        $scope.addOfficeListView.unbind("cancel");
        $scope.addOfficeListView.bind("dataBound", $scope.addLawFirmListViewDataBound);
        $scope.addOfficeListView.bind("edit", $scope.officeListViewOnEdit);
        $scope.addOfficeListView.bind("cancel", $scope.lawFirmListViewClosing);
        $scope.checkboxModel.AddAnotherOffice = false;
        $scope.checkboxModel.AddLawFirmOfficeEmployees = false;
        $scope.addOfficeListView.remove($scope.addOfficeListView.element.children().first());
        setTimeout(function () {
            $scope.addOfficeListView.add();
            $scope.addOfficeListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            if (typeof lawfirm !== 'undefined') {
                var lawFirmOfficeCtrl = $scope.addOfficeListView.element.find("#officeLawFirmComboBox").data("kendoComboBox");
                lawFirmOfficeCtrl.unbind('dataBound');
                lawFirmOfficeCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.LawFirmID === parseInt(lawfirmId);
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
            localStorageService.add("cDirty", 'false');
            $scope.preventSearchFromShowing = false;
            if ($("#OfficeName").val() == "") {
                $("#StatusOfficeA")[0].checked = true;
            }
            $scope.checkboxModel.AddLawFirmOfficeEmployees = true;
        }, 100);
    }

    $scope.addOffice = function (lawfirm, addr1, city, postalCode, countryCode, stateCode, $event, addr2, addr3) {
        $scope.DisableLFirm = false;  //LSS-11806 Disable text fields for lawfirm maintenece for progressive
        $scope.DisableNameTaxIdArch = false;

        $scope.melissaAddressCount = 0;
        if (typeof lawfirm == 'undefined') {
            var lfVal = "";
            var lfId = "";
            if (($('#LawFirmComboBox').data("kendoComboBox").value() || "") != "") {
                lfVal = $('#LawFirmComboBox').data("kendoComboBox").text();
                lfId = $('#LawFirmComboBox').data("kendoComboBox").value();
                localStorageService.add("NewLFID", lfId);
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
                    sCompanyName: $('#LawFirmComboBox').data("kendoComboBox").value()
                },
                async: false,
                cache: false,
                success: function (result) {
                    resultData = result;
                    if ($scope.currentCompanyTypeCode == "L" && $scope.ParentCompanyName == "Florida Peninsula") {
                        $scope.DisableLFirm = true;
                        $scope.RequiredFields.TemplateOfficeTaxId = false;
                    }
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
        }
        //localStorageService.add("cDirty", 'false');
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
                            fnaddOffice(lawfirm, addr1, city, postalCode, countryCode, stateCode, $event, addr2, addr3);
                            SetFocus('officeLawFirmComboBox', 2000, 2);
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
            fnaddOffice(lawfirm, addr1, city, postalCode, countryCode, stateCode, $event, addr2, addr3);
            SetFocus('officeLawFirmComboBox', 2000, 2);
        }
        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();
    }
    function fnAddEmployee(lawfirmId, office, $event) {
        if ($event)
            $event.preventDefault();
        if ($scope.disableLawfirm) {
            lawfirmId = parseInt(localStorageService.get("userProfileData").CompanyId);
        }
        $scope.showNewLawFirm = false;
        $scope.showNewOffice = false
        $scope.showNewEmployee = true;
        $scope.showNewRate = false;
        $scope.isExpandedRow = false;
        localStorageService.add("employeeOffice", office);
        $scope.preventSearchFromShowing = true;
        $scope.ToggleActiveButtons("#addEmployeeBtn");
        $scope.addEmployeeListView = $("#addEmployeeListView").data("kendoListView");
        $scope.addEmployeeListView.unbind("dataBound");
        $scope.addEmployeeListView.unbind("edit");
        $scope.addEmployeeListView.unbind("cancel");
        $scope.addEmployeeListView.bind("dataBound", $scope.addLawFirmListViewDataBound);
        $scope.addEmployeeListView.bind("edit", $scope.employeeListViewOnEdit);
        $scope.addEmployeeListView.bind("cancel", $scope.lawFirmListViewClosing);
        $scope.addEmployeeListView.remove($scope.addEmployeeListView.element.children().first());
        setTimeout(function () {
            $scope.addEmployeeListView.add();
            //bindEmployeePracticeMultiSelectControl();
            $scope.addEmployeeListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            $scope.checkboxModel.AddAnotherEmployee = false;
            if ($scope.showLFByTK) {    //LSS-14771
                $scope.checkboxModel.AddTkRates = true;
            }
            else {
                $scope.checkboxModel.AddTkRates = false;
            }

            if ($scope.disableLawfirm) {
                $scope.varADLS_LFValidMsg = $scope.Labels.ADLS_LFValidMsg;
            }
            else {
                $scope.varADLS_LFValidMsg = "";
            }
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
                        //return dataItem.LawFirm === lawfirmId;
                        return dataItem.LawFirmID === parseInt(lawfirmId);
                    });
                    this.trigger("change");
                    if (typeof emplOfficeCtrl !== 'undefined') {
                        emplOfficeCtrl.dataSource.read();
                    }
                });
            }
            if (typeof office !== 'undefined') {
                var emplOfficeCtrl = $scope.addEmployeeListView.element.find("#employeeOfficeComboBox").data("kendoComboBox");
                emplOfficeCtrl.unbind('dataBound');
                emplOfficeCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.Office == office;
                    });
                });
            }
            $scope.preventSearchFromShowing = false;
            if ($('input[name="FirstName"]').val() == "") {
                $("input[name=EmpStatus][value=A]").prop('checked', true);
                $("input[name=ResetPWD][value=N]").prop('checked', true);
                $("input[name=BillingContact][value=N]").prop('checked', true);
                $("input[name=PrimaryContact][value=N]").prop('checked', true);
            }
            var PracticeAreaSource = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: getPrimaryBillingAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            sCompanyID: lawfirmId
                        }
                    }
                }
            });
        }, 100);
    }
    $scope.addEmployee = function (lawfirmId, office, $event) {
        $scope.RequiredFields.BarAdmittanceDate = false;
        $scope.RequiredFields.YearsOfExperience = false;
        if (typeof lawfirmId == 'undefined') {
            if (($('#LawFirmComboBox').data("kendoComboBox").value() || "") != "") {
                lawfirmId = $('#LawFirmComboBox').data("kendoComboBox").value();
                office = $('#OfficeComboBox').data("kendoComboBox").text();
            }
            else {
                if ($scope.isExpandedRow) {
                    lawfirmId = $scope.companyIDcurrentRow;
                    office = $scope.OfficeNameCurrentRow;
                }
            }
        }
        //localStorageService.add("cDirty", 'false');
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
                            fnAddEmployee(lawfirmId, office, $event);
                            SetFocus('employeeLawFirmComboBox', 2000, 2);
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
            fnAddEmployee(lawfirmId, office, $event);
            SetFocus('employeeLawFirmComboBox', 2000, 2);
        }
    }

    function fnAddRate(lawfirmID, office, employee) {
        $scope.showNewRate = true;
        $scope.showNewOffice = false;
        $scope.showNewEmployee = false;
        $scope.showNewLawFirm = false;
        $scope.isExpandedRow = false;
        var TimekeeperInit = localStorageService.get("TimekeeperInit");
        localStorageService.remove("TimekeeperInit");
        $scope.ToggleActiveButtons("#addRateBtn");
        $scope.preventSearchFromShowing = true;
        $scope.TKApprovalIndicator = 'N';
        if (!$scope.disableLawfirm) { // if not lawfirm user (if division user).
            $scope.TKApprovalIndicator = 'Y';
        }
        $scope.addRateListView = $("#addRateListView").data("kendoListView");
        $scope.addRateListView.unbind("dataBound");
        $scope.addRateListView.unbind("edit");
        $scope.addRateListView.unbind("cancel");
        $scope.addRateListView.bind("dataBound", $scope.addLawFirmListViewDataBound);
        $scope.addRateListView.bind("edit", $scope.rateListViewOnEdit);
        $scope.addRateListView.bind("cancel", $scope.lawFirmListViewClosing);
        $scope.addRateListView.remove($scope.addRateListView.element.children().first());
        setTimeout(function () {
            $scope.addRateListView.add();
            $scope.addRateListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            $scope.checkboxModel.AddAnotherEmployee = false;
            $scope.checkboxModel.AddTkRates = true;
            if (typeof lawfirmID !== 'undefined') {
                var rateLawFirmCtrl = $scope.addRateListView.element.find("#rateLawFirmComboBox").data("kendoComboBox");
                rateLawFirmCtrl.unbind('dataBound');
                rateLawFirmCtrl.bind('dataBound', function () {
                    this.select(function (dataItem) {
                        return dataItem.LawFirmID === parseInt(lawfirmID);
                    });
                    this.trigger("change");
                    $scope.addRateListView.element.find("#rateOfficeComboBox").data("kendoComboBox").dataSource.read();
                });

                if (typeof office !== 'undefined') {
                    var rateOfficeCtrl = $scope.addRateListView.element.find("#rateOfficeComboBox").data("kendoComboBox");
                    rateOfficeCtrl.unbind('dataBound');
                    rateOfficeCtrl.bind('dataBound', function () {
                        this.select(function (dataItem) {
                            return dataItem.OfficeID === office;
                        });
                        this.trigger("change");
                        $scope.addRateListView.element.find("#rateEmployeeComboBox").data("kendoComboBox").dataSource.read();
                    });

                    if (typeof employee !== 'undefined') {
                        var rateEmployeeCtrl = $scope.addRateListView.element.find("#rateEmployeeComboBox").data("kendoComboBox");
                        rateEmployeeCtrl.unbind('dataBound');
                        rateEmployeeCtrl.bind('dataBound', function () {
                            this.select(-1);
                            this.select(function (dataItem) {
                                return (dataItem.EmployeeID == parseInt(employee) || dataItem.EmployeeName == employee);
                            });
                            if (typeof this.dataItem(this.selectedIndex) !== 'undefined') {
                                $('#TimekeeperInitials').val(this.dataItem(this.selectedIndex).EmployeeCD);
                                $('#TimekeeperName').val(this.dataItem(this.selectedIndex).EmployeeName);
                                if (TimekeeperInit != null)
                                    $('#TimekeeperInitials').val(TimekeeperInit);
                            }
                        });
                    }
                }
            }
            if (typeof $scope.screenConfig.ConfigDetails[6] !== 'undefined') {
                $scope.disableAppIndY = $scope.screenConfig.ConfigDetails[6].Disabled;
            }
            if (typeof $scope.screenConfig.ConfigDetails[7] !== 'undefined') {
                $scope.disableAppIndN = $scope.screenConfig.ConfigDetails[7].Disabled;
            }
            if (typeof $scope.screenConfig.ConfigDetails[8] !== 'undefined') {
                $scope.disableAppIndD = $scope.screenConfig.ConfigDetails[8].Disabled;
            }
            if (typeof $scope.screenConfig.ConfigDetails[9] !== 'undefined') {
                $scope.TKApprovalIndicator = $scope.screenConfig.ConfigDetails[9].Value;
            }
            $scope.preventSearchFromShowing = false;
            $scope.addRateListView.element.find("#AddTkRates")[0].checked = true;
            if (TimekeeperInit != null) {
                $('#TimekeeperInitials').val(TimekeeperInit);
            }
            switch ($scope.TKApprovalIndicator) {
                case 'Y':
                    $('#ApprovalIndicatorY').prop('checked', 'checked');
                    break;
                case 'N':
                    $('#ApprovalIndicatorN').prop('checked', 'checked');
                    break;
            }
        }, 100);
    }

    $scope.addRate = function (lawfirmID, office, employee) {
        $('#TimekeeperInitials').val("");
        if ($scope.isExpandedRow) {
            lawfirmID = $scope.companyIDcurrentRow;
            office = $scope.OfficeIdCurrentRow;
            employee = $scope.EmpIdCurrentRow;
        }
        //localStorageService.add("cDirty", 'false');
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
                            fnAddRate(lawfirmID, office, employee);
                            SetFocus('rateLawFirmComboBox', 2000, 2);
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
            fnAddRate(lawfirmID, office, employee);
            SetFocus('rateLawFirmComboBox', 2000, 2);
        }
    }

    //$scope.ExpandSearchPanel = function () {
    //    panelBar.select(panelBar.element.children("li")[0]);
    //    var item = panelBar.select();

    //    panelBar.expand(item);
    //}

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
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        sCompanyTypeCode: "L",
                        sOfficeOnlyAccessInd: "N",
                        iEmployeeId: localStorageService.get("userProfileData").EmployeeId,
                        sDivision: null,
                        sOffice: null,
                        sUserGroup: null,
                        sFirstName: "",
                        sLastName: "",
                        sEmployeeNumber: "null",
                        sUserId: "",
                        iFirstRow: 0,
                        iLastRow: 100000000,
                        sSortOrder: []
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
                e.data.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                e.data.models[0].CompanyTypeCode = "L";//$scope.currentCompanyTypeCode;
                //e.data.models[0].LawLocaleId = e.data.models[0].LocaleId;
                var SelectedLFCertiItems = $('#FirmCertitems_null').data('kendoMultiSelect').value();
                e.data.models[0].LawFirmCertData = [];
                for (var i = 0; i < SelectedLFCertiItems.length; i++) {
                    var ValTK = "" + SelectedLFCertiItems[i];
                    e.data.models[0].LawFirmCertData.push({ LawFirmCertificationID: ValTK })
                }

                if (e.data.models[0].Status === "") {
                    e.data.models[0].Status = "A";
                }
                if (e.data.models[0].StateId === "") {
                    e.data.models[0].StateId = $scope.stateCtrl.dataItem($scope.stateCtrl.selectedIndex).StateId;
                    e.data.models[0].StateCode = $scope.stateCtrl.dataItem($scope.stateCtrl.selectedIndex).StateCd;
                }
                //Added by Manika
                if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                    e.data.models[0].AddressVerifiedByMelissa = true;
                }
                else {
                    e.data.models[0].AddressVerifiedByMelissa = false;
                }
                e.data.models[0].Addr1 = $("#LFAddr1").val();
                e.data.models[0].Addr2 = $("#LFAddr2").val();
                e.data.models[0].Addr3 = $("#Addr3").val();

                e.data.models[0].Locale_id = e.data.models[0].LocaleId == undefined ? "1" : e.data.models[0].LocaleId;
                e.data.models[0].LawLocaleId = e.data.models[0].Locale_id;

                //SB
                var ctrl = $("#lawfirmByDivision").data("kendoMultiSelect").value();
                var lawfirmTypeCtrl2 = $(".lawfirmType").find('select').data("kendoComboBox").text()
                if (($scope.showLFByDiv && lawfirmTypeCtrl2.toUpperCase() == 'NON-PANEL') || ($scope.showLFByDiv && lawfirmTypeCtrl2 == 'Client' && $scope.ParentCompanyName == 'Crawford'))
                    e.data.models[0].LFBYDIV = ctrl.join(';') == "" ? '0' : ctrl.join(';');
                else
                    e.data.models[0].LFBYDIV = '0';
                //SB

                $.ajax({
                    url: addLawFirmAPI,
                    data: { iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: null, Lawfirm: JSON.stringify(e.data.models[0]) },
                    dataType: "json",
                    success: function (result) {
                        if (result !== -1 && result != 2) {
                            localStorageService.add("NewLFID", result);
                            $scope.cleanUpAfterAddLawfirm();
                            if ($scope.checkboxModel.AddAnotherLawFirm) {
                                $scope.addLawfirm();
                            } else if ($scope.checkboxModel.AddLawFirmOffice) {
                                $scope.addOffice(e.data.models[0].Lawfirm, e.data.models[0].Addr1, e.data.models[0].City, e.data.models[0].PostalCode, e.data.models[0].CountryCode, e.data.models[0].StateCode);
                            }
                        }
                        else {
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg5);
                        }
                        if (!$scope.disableLawfirm) {
                            $('#LawFirmComboBox').data("kendoComboBox").dataSource.read();
                        }
                    },
                    error: function (result) {
                        var compareString = result.responseJSON.ExceptionMessage.substr(0, 41);
                        if (compareString == "Cannot insert duplicate key row in object") {
                            showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg5);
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
                    LawfirmID: {
                        editable: false, nullable: true
                    },
                    Lawfirm: "Lawfirm",
                    City: "City",
                    StateId: {
                        type: "string"
                    },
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
                    Addr1: {
                        type: "string"
                    },
                    Addr2: {
                        type: "string"
                    },
                    Addr3: {
                        type: "string"
                    },
                    PostalCode: {
                        type: "string"
                    },
                    CountryCode: {
                        type: "string"
                    },
                    Status: {
                        type: "string"
                    },
                    PayType: {
                        type: "string"
                    },
                    WebSite: {
                        type: "string"
                    },
                    Email: {
                        validation: {
                            email: true
                        }
                    },
                    LawfirmTypeId: { type: "string" },
                    LawfirmTypeDesc: { type: "string" },
                    ServiceArea: {
                        type: "string"
                    },
                    EBillOnly: {
                        type: "boolean"
                    },
                    SubmitEBill: {
                        type: "boolean"
                    },
                    TrainingCaseMngmnt: { type: "boolean" },
                    MHRating: {
                        type: "string"
                    },
                    NationalCounsel: {
                        type: "boolean"
                    },
                    ByPassAnalysis: { type: "boolean" },
                    Culture: {
                        type: "string"
                    },
                    Guidelinces: {
                        type: "string"
                    },
                    TaxID: {
                        type: "string"
                    },
                    CurrencyCode: {
                        type: "string"
                    },
                    EmailImageLoc: {
                        type: "string"
                    },
                    CaseMangmnt: {
                        type: "string"
                    },
                    LawLocaleId: {
                        type: "string"
                    },
                    HighExposure: {
                        type: "boolean"
                    },
                    LawFirmCertData: {},
                    RelationshipPartnerName: {
                        type: "string"
                    }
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
                if (!$scope.addNewOfficeIsStarted) {
                    $scope.addNewOfficeIsStarted = true;
                    e.data.models[0].PostalCode = $('#officePostalCode').val();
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
                        e.data.models[0].OfficeTypeCD = "L";
                    }
                    if (e.data.models[0].StateId === "") {
                        e.data.models[0].StateId = $scope.stateOfficeCtrl.dataItem($scope.stateOfficeCtrl.selectedIndex).StateId;
                        e.data.models[0].StateCode = $scope.stateOfficeCtrl.dataItem($scope.stateOfficeCtrl.selectedIndex).StateCd;
                    }
                    //Added by Manika
                    if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                        e.data.models[0].AddressVerifiedByMelissa = true;
                    }
                    else {
                        e.data.models[0].AddressVerifiedByMelissa = false;
                    }
                    e.data.models[0].Addr1 = $("#officeAddr1").val();
                    e.data.models[0].Addr2 = $("#officeAddr2").val();
                    e.data.models[0].Addr3 = $("#officeAddr3").val();

                    $.ajax({
                        url: addLawFirmOfficeAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: null, LawfirmOffice: JSON.stringify(e.data.models[0])
                        },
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
                                //  $scope.cleanUpAfterAddOffice();
                            }
                            $scope.addNewOfficeIsStarted = false;
                        },
                        error: function (result) {
                            var compareString = result.responseJSON.ExceptionMessage.substr(0, 41);
                            if (compareString == "Cannot insert duplicate key row in object") {
                                showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg6);
                            }
                            $scope.cleanUpAfterAddOffice();
                            $scope.addNewOfficeIsStarted = false;
                        }
                    });
                }
                // }
            }
        },
        batch: true,
        schema: {
            data: "OfficeData",
            model: {
                id: "OfficeID",
                fields: {
                    Office: {
                        type: "string"
                    },
                    City: {
                        type: "string"
                    },
                    StateId: {
                        type: "string"
                    },
                    StateCode: {
                        type: "string",
                        validation: {
                            required: true,
                            statevalidation: function (input) {
                                if (input.is("[name='state']") && input[0].value === "" && input[0].textContent !== "No Valid States") {
                                    input.attr("data-statevalidation-msg", "Selection required");
                                    return false;
                                }

                                return true;
                            }
                        }
                    },
                    Addr1: {
                        type: "string"
                    },
                    Addr2: {
                        type: "string"
                    },
                    Addr3: {
                        type: "string"
                    },
                    PostalCode: {
                        type: "string"
                    },
                    CountryCode: {
                        type: "string"
                    },
                    OfficeCode: {
                        type: "string"
                    },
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
                                if (!$scope.OfficevendorId) {
                                    if (input.is("[name='Tollfree']") && input[0].value !== '') {
                                        if (input.is("[name='Tollfree']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                            return false;
                                        }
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
                    PrimaryContact: {
                        type: "string"
                    },
                    PrimaryContactId: { type: "string" },
                    BillingContact: { type: "string" },
                    BillingContactId: { type: "string" },
                    Email: {
                        validation: {
                            email: true, required: true
                        }
                    },
                    AdditionalContact: {
                        type: "string"
                    },
                    AdditionalContactId: { type: "string" },
                    FirmtaxId: {
                        type: "string",
                        validation: {
                            required: true,
                            firmtaxidvalidation: function (input) {
                                if (input.is("[name='FirmtaxId']") && input[0].value === "") {
                                    input.attr("k-firmtaxidvalidation-msg", "Tax ID is required");
                                    return false;
                                }

                                return true;
                            }
                        }
                    },
                    AccountNo: {
                        type: "string"
                    },
                    CompanyID: {
                        type: "string"
                    },
                    FirmStatusCd: {
                        type: "string"
                    },
                    AllLFOfficesUpdate: { type: "string" },
                    OfficeID: {
                        editable: false, nullable: true
                    },
                    OfficeTypeCD: { type: "string" },
                    RelatedOfficeID: {
                        type: "string"
                    },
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
                var PracId = '';
                var multiselectId = e.data.models[0].EmployeeID;
                var states = $('#' + multiselectId).data("kendoMultiSelect").value();
                angular.forEach(states, function (value, key) {
                    if (value != 0)
                        PracId = PracId + value + ',';

                });

                var PrascticeId = PracId.slice(0, -1);
                var currentEmpPractice = "";
                var multiDataItems = $('#' + multiselectId).data("kendoMultiSelect").dataItems();
                for (var i = 0; i < multiDataItems.length; i++) {
                    currentEmpPractice = currentEmpPractice + multiDataItems[i].EmpPraticeAreaName + ",";
                }
                var EmpPractName = currentEmpPractice.slice(0, -1);
                if (typeof e.data.models[0].EmpPraticeAreaID !== 'undefined') {
                    e.data.models[0].EmpPraticeAreaID = PrascticeId;
                    e.data.models[0].EmpPraticeAreaName = EmpPractName;
                }
                e.data.models[0].EmpPraticeAreaID = PrascticeId;
                e.data.models[0].LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                e.data.models[0].CompanyID = $scope.EmployeeLawFirmCtrl.dataItem().LawFirmID;
                e.data.models[0].LawFirm = $scope.EmployeeLawFirmCtrl.dataItem().LawFirm;
                e.data.models[0].OfficeID = $scope.EmployeeOfficeCtrl.dataItem().OfficeID;
                e.data.models[0].Office = $scope.EmployeeOfficeCtrl.dataItem().Office;
                //e.data.models[0].LocaleId = 1;
                if (e.data.models[0].EmpStatus === "") {
                    e.data.models[0].EmpStatus = "A";
                }
                //if (e.data.models[0].Email === "") {
                //    var envData = getCurrentEnvData();
                //    e.data.models[0].Email = e.data.models[0].UserID + "@" + envData.DefaultEmailDomain;
                //}

                // Set changed Diversity values on Insert
                e.data.models[0].EmpGenderID = $('#EmployeeGender_null').data("kendoComboBox").value();
                e.data.models[0].EmpGenderDesc = $('#EmployeeGender_null').data("kendoComboBox").text();
                e.data.models[0].EmpEthnicityID = $('#EmployeeEthnicity_null').data("kendoComboBox").value();
                e.data.models[0].EmpEthnicityDesc = $('#EmployeeEthnicity_null').data("kendoComboBox").text();

                var SelectedOtherTKItems = $('#ddlOtherTkitems_null').data('kendoMultiSelect').value();
                e.data.models[0].EmpOtherTkData = [];
                for (var i = 0; i < SelectedOtherTKItems.length; i++) {
                    var ValTK = "" + SelectedOtherTKItems[i];
                    e.data.models[0].EmpOtherTkData.push({
                        EmpOtherTkID: ValTK
                    })
                }

                e.data.models[0].LocaleId = e.data.models[0].LocaleId == "" ? "1" : e.data.models[0].LocaleId;
                var adDate = typeof e.data.models[0].BarAdmittanceDate === 'undefined' ? "" : kendo.parseDate(e.data.models[0].BarAdmittanceDate);
                e.data.models[0].BarAdmittanceDate = kendo.toString(adDate, "MM-dd-yyyy");
                e.data.models[0].YearsOfExperience = e.data.models[0].YearsOfExperience == "" ? "0" : e.data.models[0].YearsOfExperience;
                e.data.models[0].UserID = $('#UserID').val();
                $.ajax({
                    url: addLawFirmEmployeeAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: null, LawfirmEmployee: JSON.stringify(e.data.models[0])
                    },
                    dataType: "json",
                    success: function (result) {
                        if (result !== "-1" && result !== "-2" && result !== "-3" && result !== "-4") {
                            if ($scope.checkboxModel.AddAnotherEmployee) {
                                $scope.addEmployee();
                            } else {
                                $scope.cleanUpAfterAddEmployee();
                                localStorageService.add("TimekeeperInit", e.data.models[0].TimekeeperInit);
                                if ($scope.checkboxModel.AddTkRates) {
                                    $scope.addRate(e.data.models[0].CompanyID, e.data.models[0].OfficeID.toString(), e.data.models[0].LastName + ', ' + e.data.models[0].FirstName + ' ' + e.data.models[0].MidInitial);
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
        },
        batch: true,
        schema: {
            data: "EmployeeData",
            model: {
                id: "EmployeeID",
                fields: {
                    FirstName: {
                        type: "string"
                    },
                    MidInitial: {
                        type: "string"
                    },
                    LastName: {
                        type: "string"
                    },
                    UserID: {
                        type: "string"
                    },
                    TimekeeperInit: {
                        type: "string"
                    },
                    Title: {
                        type: "string"
                    },
                    EmpStatus: {
                        type: "string"
                    },
                    UserGroupCode: {
                        type: "string"
                    },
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
                    CatgCode: {
                        type: "string"
                    },
                    PrimaryContact: {
                        type: "string"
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
                    Culture: {
                        type: "string"
                    },
                    BillingContact: {
                        type: "string"
                    },
                    CompanyID: {
                        type: "string"
                    },
                    EmpCode: {
                        type: "string"
                    },
                    EmployeeID: {
                        editable: false, nullable: true
                    },
                    EmpManagerID: { type: "string" },
                    OfficeID: {
                        type: "string"
                    },
                    LoginStatusCode: {
                        type: "string"
                    },
                    UserIDBO: {
                        type: "string"
                    },
                    PasswordBO: {
                        type: "string"
                    },
                    LocaleId: {
                        type: "string"
                    },
                    ResetPWD: {
                        type: "string"
                    },
                    EmpPraticeAreaID: {
                        type: "string"
                    },
                    EmpPraticeAreaName: { type: "string" },
                    BarAdmittanceDate: {
                        type: "date"
                    },
                    YearsOfExperience: {
                        type: "number"
                    },
                    EmpGenderID: {
                        type: "string"
                    },
                    EmpGenderDesc: {
                        type: "string"
                    },
                    EmpEthnicityID: {
                        type: "string"
                    },
                    EmpEthnicityDesc: {
                        type: "string"
                    },
                    EmpOtherTkData: {}

                }
            }
        }
    });

    $scope.cleanUpAfterAddRate = function () {
        $scope.lawFirmListViewClosing();
        localStorageService.add("cDirty", 'false');
        $scope.addRateListView.remove($scope.addRateListView.element.children().first());
        $scope.loadGrid();
    }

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
            $.ajax({
                url: getDeclineNotesDefaultCommentsAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    EmpId: localStorageService.get("userProfileData").EmployeeId,
                },
                dataType: "json",
                success: function (result) {
                    $scope.DeclineNotes = result;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
            });
            //$scope.$apply();
            var addDeclineNotes = $('#AddDeclineNotes');
            var declineNotesTextArea = addDeclineNotes.find('#DeclineNotesTextArea');
            declineNotesTextArea[0].value = "";
            addDeclineNotes.modal('show');
        }
    }

    $scope.rateDetailCompanySourceNew = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                if ($scope.tkRateValidator.validate()) {

                    e.data.models[0].EmployeeID = $scope.rateEmployeeCtrl.dataItem().EmployeeID;
                    e.data.models[0].ApprovalIndicator = $scope.TKApprovalIndicator;

                    var effDate = kendo.parseDate(e.data.models[0].EffectiveDate);
                    if (effDate === null) {
                        effDate = kendo.parseDate(e.data.models[0].rateEffectiveDate);
                    }
                    var expDate = kendo.parseDate(e.data.models[0].rateExpirationDate);
                    if (expDate === null) {
                        expDate = kendo.parseDate(e.data.models[0].ExpirationDate);
                    }
                    e.data.models[0].EffectiveDate = kendo.toString(effDate, "MM-dd-yyyy");
                    e.data.models[0].ExpirationDate = kendo.toString(expDate, "MM-dd-yyyy");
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
                    if ($scope.disableLawfirm)
                        e.data.models[0].FOLOBCd = 0;
                    else {
                        e.data.models[0].FOLOBCd = (typeof $scope.rateLOBTypeCtrl.dataItem() !== 'undefined')
                            ? $scope.rateLOBTypeCtrl.dataItem().LawFirmLOBTypeId
                            : 0;
                    }
                    if (typeof $scope.declineNotesTextArea !== 'undefined') {
                        e.data.models[0].DeclineNotes = $scope.declineNotesTextArea;
                    }
                    //e.data.models[0].TimekeeperCategoryCode = (typeof $scope.rateTKCatCodeCtrl.dataItem() !== 'undefined')
                    //    ? $scope.rateTKCatCodeCtrl.dataItem().TimekeeperCategoryCode
                    //    : "";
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
            }
        },
        batch: true,
        schema: {
            data: "RateData",
            model: {
                id: "RateID",
                fields: {
                    DivisionID: {
                        type: "string"
                    },
                    DivisionOfficeID: {
                        type: "string"
                    },
                    LobCD: {
                        type: "string"
                    },
                    MatterID: {
                        type: "number"
                    },
                    HourlyRate: {
                        type: "number"
                    },
                    EffectiveDate: {
                        type: "string"
                    },
                    ExpirationDate: {
                        type: "string", defaultValue: "12/31/2049"
                    },
                    ApprovalIndicator: {
                        type: "string"
                    },
                    TimekeeperCategoryCode: {
                        type: "string"
                    },
                    TimekeeperEmployeeID: { type: "string" },
                    FOLOBCd: {
                        type: "string"
                    },
                    FirmOfficeId: {
                        type: "string"
                    },
                    DeclineNotes: {
                        type: "string"
                    },
                    RateID: {
                        editable: false, nullable: true
                    }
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
                showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg3)
            }
        });
    }

    $scope.StateOfficeComboBoxOnChange = function (e) {
        if ($scope.showGrid) {
            $scope.OfficeDetailDataSource.at(0).StateCode = this.dataItem(e.sender.selectedIndex).StateCd;
            $scope.OfficeDetailDataSource.at(0).StateId = this.dataItem(e.sender.selectedIndex).StateId;
            $scope.OfficeDetailDataSource.at(0).dirty = true;
        }
        else {
            $scope.officeDetailCompanySourceNew.at(0).StateCode = this.dataItem(e.sender.selectedIndex).StateCd;
            $scope.officeDetailCompanySourceNew.at(0).StateId = this.dataItem(e.sender.selectedIndex).StateId;
            $scope.officeDetailCompanySourceNew.at(0).dirty = true;
        }
    }

    $scope.CountryOfficeComboBoxOnSelect = function (e) {
        $scope.OfficeDetailDataSource.at(0).StateCode = "";
        $scope.OfficeDetailDataSource.at(0).StateId = "";
    }

    $scope.CountryOfficeComboBoxOnChange = function (e) {
        if (typeof $scope.countryOfficeCtrl.selectedIndex === 'undefined' || $scope.countryOfficeCtrl.selectedIndex === -1 || $scope.countryOfficeCtrl.value() === "") {
            $scope.countryOfficeCtrl.selectedIndex = -1;
            $scope.countryOfficeCtrl.value("");
        } else {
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
        $scope.showNewRate = false;
        $scope.expandedRow = null;
        $scope.isExpandedRow = false;
        var sort = $scope.theGrid.dataSource.sort();
        if (sort) {
            $scope.theGrid.dataSource.sort(null);
        } else {
            if ($scope.flag == 0) {
                $scope.isNewSearch = false;
            }
            $scope.theGrid.dataSource.read();
        }
        $scope.flag = 1;
        $scope.currentOfficeID = null;
        $scope.currentEmployeeID = null;
        commonLssService.SetColumnOrderFromCriteria('theGrid');
        localStorageService.add("cDirty", 'false');
    };

    $scope.clearFilter = function () {
        var offDataSource = new kendo.data.DataSource({
            data: []
        });
        $scope.SearchLawFirmDataSource.filter({});
        searchCompanyID = '';
        if ($scope.showLawfirm) {
            $('#LawFirmComboBox').data("kendoComboBox").select(-1);
            $('#LawFirmComboBox').data("kendoComboBox").value("");
        }
        $scope.LawFirmComboBoxOnChange();


        $('#subgroupComboBox').data("kendoComboBox").select(0);
        $("#firstname").val("");
        $("#lastname").val("");
        $("#userid").val("");
        $("#timekeeper").val("");
        $('#empStatusComboBox').data("kendoComboBox").value("");
    }

    $scope.takeGridData = function () {
        var lawFirm = $('#LawFirmComboBox').data("kendoComboBox").value();
        var office = $('#OfficeComboBox').data("kendoComboBox").value();
        var userGroup = $('#subgroupComboBox').data("kendoComboBox").value();
        if (typeof lawFirm === 'undefined' || lawFirm === '' || lawFirm === '0')
            lawFirm = 'null';
        if (typeof office === 'undefined' || office === '' || office === '0')
            office = 'null';
        if (typeof userGroup === 'undefined' || userGroup === '' || userGroup === 'All')
            userGroup = 'null';

        return {
            CompanyTypeCode: "L",
            OfficeOnlyAccessInd: "N",
            EmployeeId: localStorageService.get("userProfileData").EmployeeId,
            Division: EscapeSpecialChars(lawFirm),
            Office: EscapeSpecialChars(office),
            UserGroup: userGroup,
            FirstName: EscapeSpecialChars($("#firstname").val()),
            LastName: EscapeSpecialChars($("#lastname").val()),
            EmployeeNumber: EscapeSpecialChars($("#timekeeper").val()),
            UserId: EscapeSpecialChars($("#userid").val()),
            FirstRow: 0,
            LastRow: 100,
            EmpStatus: $('#empStatusComboBox').data("kendoComboBox").value()
        };
    }

    $scope.detailGridOptions = function (dataItem) {
        var rategridoptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Rate Grid Export', 'ratedetailsgrid'));

        rategridoptions.columns = [
            {
                field: "OfficeName", title: $scope.Labels.ADLS_Rate_OfficeName, headerAttributes: {
                    style: "white-space: normal"
                }, width: "90px"
            },
            {
                field: "Division", title: $scope.Labels.ADLS_Rate_Division, headerAttributes: {
                    style: "white-space: normal"
                }, width: "110px"
            },
            {
                field: "DivOffice", title: $scope.Labels.ADLS_Rate_DivisionOffice, headerAttributes: {
                    style: "white-space: normal"
                }, width: "120px"
            },
            {
                field: "LOBCd", title: $scope.Labels.ADLS_Rate_LOBCd, headerAttributes: {
                    style: "white-space: normal"
                }, width: "90px"
            },
            {
                field: "MatterID", title: $scope.Labels.ADLS_Rate_MatterId, width: "100px",
                attributes: {
                    "class": "textalignright"
                }, headerAttributes: {
                    "class": "textalignright", style: "white-space: normal"
                }
            },
            {
                field: "TimeKeeperName", title: $scope.Labels.ADLS_Rate_TimekeeperName, headerAttributes: {
                    style: "white-space: normal"
                }, width: "130px"
            },
            {
                field: "TKInitial", title: $scope.Labels.ADLS_Rate_TKInitials, headerAttributes: {
                    style: "white-space: normal"
                }, width: "100px"
            },
            {
                field: "HourlyRate", title: $scope.Labels.ADLS_Rate_HourlyRate, type: "number", format: "{0:n4}",
                width: "100px",
                attributes: {
                    "class": "textalignright"
                }, headerAttributes: {
                    "class": "textalignright", style: "white-space: normal"
                }
            },
            {
                field: "EffDate", template: "#= (EffDate === null?' ':kendo.toString(kendo.parseDate(EffDate), 'MM/dd/yyyy'))#", title: $scope.Labels.ADLS_Rate_EffectiveDate, headerAttributes: { style: "white-space: normal" }, width: "120px"
            },
            {
                field: "ApprInd", title: $scope.Labels.ADLS_Rate_ApprInd, width: "90px", headerAttributes: {
                    style: "white-space: normal"
                }
            },
            {
                field: "ExpDate", template: "#= (ExpDate === null?' ':kendo.toString(kendo.parseDate(ExpDate), 'MM/dd/yyyy'))#", title: $scope.Labels.ADLS_Rate_ExpirationDate, headerAttributes: {
                    style: "white-space: normal"
                }, width: "120px"
            },
            {
                field: "TkCatCd", title: $scope.Labels.ADLS_Rate_TkCatCd, headerAttributes: {
                    style: "white-space: normal"
                }, width: "110px"
            }
        ];
        rategridoptions.resizable = false;
        rategridoptions.dataBound = function (e) {
            commonLssService.CheckGrid('LSS Directory Grid Export', 'ratedetailsgrid');
        }

        return rategridoptions;

    };

    $scope.LOBdetailGridOptions = function (dataItem) {

        var lobgridoptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS LOB Grid Export', 'LOBdetailsGrid'));

        lobgridoptions.dataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmLOBDetailsAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            iOfficeId: $scope.selectedOfficeId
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
            },
            pageSize: 5,
            schema: {
                model: {
                    id: "FirmOfficeId",
                    fields: {
                        rowNumber: {
                            type: "number", format: "{0:n0}"
                        },
                        FirmOfficeId: {
                            type: "number"
                        },
                        DivisionId: {
                            type: "number"
                        },
                        CompanyName: {
                            type: "string"
                        },
                        LineOfBusinessCd: { type: "string" },
                        LineOfBusinessDesc: {
                            type: "string"
                        },
                        LawFirmLobTypeId: { type: "number" },
                        LawFirmLobTypeDesc: {
                            type: "string"
                        },
                        OfficeName: { type: "string" }
                    }
                }
            }
        });
        lobgridoptions.resizable = false;
        lobgridoptions.toolbar = [{ template: '<a class="k-button" tabindex="122" id="btnAdd" ng-click="listViewLOBAddButtonClick()" title="Add"><i class="fa fa-plus fa-1x"></i>Add</a>' }];
        lobgridoptions.dataBound = function () {
            commonLssService.CheckGrid('LSS LOB Grid Export', 'LOBdetailsGrid');
            var rows = this.items();
            if (rows.length > 0) {
                $(rows).each(function () {
                    var index = $(this).index() + 1;
                    var rowLabel = $(this).find(".row-number");
                    $(rowLabel).html(index);
                });
                $(".k-grid-edit").html('<span title="Edit" class="k-icon k-edit"></span>');
                $(".k-grid-delete").html('<span title="Delete" class="k-icon k-delete"></span>');
            }
            else {
                //$scope.listViewLOB.remove($scope.listViewLOB.element.children().first());
                //$scope.listViewLOB.add();
            }
        };

        lobgridoptions.columns = [
            {
                field: "rowNumber", title: $scope.Labels.ADLS_LOB_Number, template: "<span class='row-number'></span>", type: "number", format: "{0:n0}"
            },
            {
                field: "OfficeName", title: $scope.Labels.ADLS_LOB_LawFirmOffice
            },
            {
                field: "CompanyName", title: $scope.Labels.ADLS_LOB_Division
            },
            {
                field: "LineOfBusinessDesc", title: $scope.Labels.ADLS_LOB_LineOfBusiness
            },
            {
                field: "LawFirmLobTypeDesc", title: $scope.Labels.ADLS_LOB_LOBType
            },
            {
                command: [{
                    text: 'edit', click: $scope.LOBGridOptionsEdit
                }, {
                    text: 'delete', click: $scope.LOBGridOptionsDelete
                }], title: " ", width: "100px"
            },
        ];

        return lobgridoptions;

    };

    $scope.LOBGridOptionsEdit = function (e) {
        e.preventDefault();
        $scope.LOBListViewOnUpdate = true;
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        $scope.listViewLOB.dataSource.data([dataItem]);

        $scope.listViewLOB.dataSource.at(0).oldDivisionId = $scope.listViewLOB.dataSource.at(0).DivisionId;
        $scope.listViewLOB.dataSource.at(0).oldLOBCd = $scope.listViewLOB.dataSource.at(0).LineOfBusinessCd;
        $scope.listViewLOB.dataSource.at(0).oldLOBType = $scope.listViewLOB.dataSource.at(0).LawFirmLobTypeId;

        $scope.listViewLOB.edit($scope.listViewLOB.element.children().first());
    }
    $scope.LOBGridOptionsDelete = function (e) {
        e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var lobItemsCount = this.dataSource.data().length;

        bootbox.dialog({
            message: "Are you sure you want to delete this Firm Type?",
            title: "",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteLOBTypeEntryAPI,
                            data: {
                                iEnvId: localStorageService.get("userProfileData").EnvId, sDivision: dataItem.DivisionId, sOffice: dataItem.FirmOfficeId, sLOB: dataItem.LineOfBusinessCd, sLOBType: dataItem.LawFirmLobTypeId
                            },
                            dataType: "json",
                            success: function (result) {
                                if (lobItemsCount > 1) {
                                    $scope.SetLawfirmDetailLOBInfoSource();
                                } else {
                                    $scope.loadGrid();
                                }
                            }
                        });
                    }
                },
                No: {
                    label: "No"
                }
            }
        });
    }



    $scope.SaveLawfirmDocuments = function (value) {
        $('#' + value).trigger('click');
    };

    $scope.lfDocsGridOptions = function (dataItem) {
        var lfDocgridoptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS lawfirm Documents Grid Export', 'lfDocsGrid'));

        lfDocgridoptions.dataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmDocDetailsAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            iLawfirId: $scope.LfId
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
            },
            pageSize: 5,
            schema: {
                model: {
                    id: "LawfirId",
                    fields: {
                        LawfirId: { type: "number" },
                        DocmanName: { type: "string" },
                        VersionNum: { type: "string" },
                        FileName: { type: "string" },
                        FileSize: { type: "string" },
                        AuthoredBy: { type: "string" },
                        AuthoredDt: { type: "date" },
                        DocmanId: { type: "number" },
                        UploadedName: { type: "string" },
                        UploadedDTM: { type: "date" },
                        LawFirmDocId: { type: "number" }
                    }
                }
            }
        });
        lfDocgridoptions.resizable = false;
        lfDocgridoptions.toolbar = [{ template: '<a class="k-button" tabindex="122" id="btnAdd" ng-click="listViewLFDocsAddButtonClick()" title="Add"><i class="fa fa-plus fa-1x"></i>Add</a>' }];
        lfDocgridoptions.dataBound = function () {
            commonLssService.CheckGrid('LSS lawfirm Documents Grid Export', 'lfDocsGrid');
        };

        lfDocgridoptions.columns = [
            /*{ field: "LawfirmId", title: $scope.Labels.LawfirmId, Visible: false },*/
            { field: "DocmanName", title: $scope.Labels.lblDocumentName, width: 200, template: '<a href="##" ng-click="openLawFirmDoc(#=DocmanId#,#=VersionNum#,#=LawfirmId#,#=LawFirmDocId#)">#=DocmanName#</a>' },
            { field: "VersionNum", title: $scope.Labels.VersionNumber, minScreenWidth: mobileWidth },
            { field: "FileName", title: $scope.Labels.lblFileName, width: 250 },
            { field: "FileSize", title: $scope.Labels.FileSize, minScreenWidth: mobileWidth },
            { field: "AuthoredBy", title: $scope.Labels.lblAuthorBy },
            { field: "AuthoredDt", title: $scope.Labels.lblAuthoredDate, template: "#= (AuthoredDt === null?' ':kendo.toString(kendo.parseDate(AuthoredDt), 'MM/dd/yyyy'))#", minScreenWidth: mobileWidth },
            { field: "UploadedName", title: $scope.Labels.UploadedName, minScreenWidth: mobileWidth },
            { field: "UploadedDTM", title: $scope.Labels.UploadedDate, template: "#= (UploadedDTM === null?' ':kendo.toString(kendo.parseDate(UploadedDTM), 'MM/dd/yyyy'))#", minScreenWidth: mobileWidth }
        ];

        return lfDocgridoptions;

    };

    $scope.SetLawfirmDocsInfoSource = function (e) {
        $scope.listViewlfDocs.element.children().find(".lfDocsGrid").data("kendoGrid").dataSource.read();
    }

    $scope.listViewTemplateLawFirm = $("#templateLawFirm").html();
    $scope.multiSelectHeaderTemplate = $("#templateMultiSelectHeader").html();
    $scope.listViewEditTemplateLawFirm = $("#editTemplateLawFirm").html();

    $scope.listViewTemplateOffice = $("#templateOffice").html();
    $scope.listViewEditTemplateOffice = $("#editTemplateOffice").html();

    $scope.listViewTemplateEmployee = $("#templateEmployee").html();
    $scope.listViewEditTemplateEmployee = $("#editTemplateEmployee").html();

    $scope.listViewTemplateRate = $("#templateRate").html();
    $scope.listViewEditTemplateRate = $("#editTemplateRate").html();

    $scope.listViewTemplateLOB = $("#templateLOB").html();
    $scope.listViewEditTemplateLOB = $("#editTemplateLOB").html();

    $scope.listViewTemplatelfDocs = $("#templatelfDocs").html();
    $scope.listViewAddTemplatelfDocs = $("#addTemplatelfDocs").html();

    //$(document).bind("TEMPLATE_LOADED", function (e, path) {     
    //    var file = path.split('/');
    //    switch (file[file.length-1]) {
    //        case "_templateLawFirm.tmpl.htm":
    //            $scope.listViewTemplateLawFirm = $("#templateLawFirm").html();
    //            break;
    //        case "_editTemplateLawFirm.tmpl.htm":
    //            $scope.listViewEditTemplateLawFirm = $("#editTemplateLawFirm").html();
    //            break;
    //        case "_templateOffice.tmpl.htm":
    //            $scope.listViewTemplateOffice = $("#templateOffice").html();
    //            break;
    //        case "_editTemplateOffice.tmpl.htm":
    //            $scope.listViewEditTemplateOffice = $("#editTemplateOffice").html();
    //            break;
    //        case "_templateEmployee.tmpl.htm":
    //            $scope.listViewTemplateEmployee = $("#templateEmployee").html();
    //            break;
    //        case "_editTemplateEmployee.tmpl.htm":
    //            $scope.listViewEditTemplateEmployee = $("#editTemplateEmployee").html();
    //            break;
    //        case "_templateRate.tmpl.htm":
    //            $scope.listViewTemplateRate = $("#templateRate").html();
    //            break;
    //        case "_editTemplateRate.tmpl.htm":
    //            $scope.listViewEditTemplateRate = $("#editTemplateRate").html();
    //            break;
    //        case "_templateLOB.tmpl.htm":
    //            $scope.listViewTemplateLOB = $("#templateLOB").html();
    //            break;
    //        case "_editTemplateLOB.tmpl.htm":
    //            $scope.listViewEditTemplateLOB = $("#editTemplateLOB").html();
    //            break;
    //    }
    //});

    $scope.sourcePayType = new kendo.data.DataSource({
        data: localStorageService.get("commondata").PayType
    });

    $scope.sourceCountry = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Country,
        sort: {
            field: "Country", dir: "asc"
        }
    });

    $scope.sourceCulture = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Culture
    });

    $scope.sourceMHRating = new kendo.data.DataSource({
        data: localStorageService.get("commondata").MHRating
    });

    //SB    
    $scope.sourceLawfirmTypeByDiv = new kendo.data.DataSource({
        transport: {
            read: {
                //url: getListOfDivisionsAPI,
                url: timekeeperDivisionListAPI,
                data: {
                    //iEnvID: localStorageService.get("userProfileData").EnvId,
                    //empID: localStorageService.get("userProfileData").EmployeeId
                    envId: localStorageService.get("userProfileData").EnvId,
                    empId: localStorageService.get("userProfileData").EmployeeId
                }
            }
        }
    });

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
    //SB

    $scope.sourceLawfirmType = new kendo.data.DataSource({
        data: localStorageService.get("commondata").LawfirmType
    });

    //Datasources used for comboBoxes in the Filter div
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
                        if ($scope.showNewRate && !$scope.disableLawfirm) {
                            result.unshift({
                                "LawFirmID": "0", "LawFirm": "Selection Required"
                            });
                        }
                        else if (!$scope.disableLawfirm) {
                            result.unshift({
                                "LawFirmID": "0", "LawFirm": "All"
                            });
                        }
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

    $scope.SearchUserGroupDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: usergrpAPI,
                    data: {
                        EnvId: localStorageService.get("userProfileData").EnvId,
                        CompanyCode: "L"
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({
                            "UserGroupID": "All"
                        });
                        options.success(result);
                    }
                });
            }
        },
        schema: {
            model: {
                id: "UserGroupID",
                fields: {
                    UserGroupID: {
                        type: "string"
                    },
                    UserGroup: {
                        type: "string"
                    }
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
                var result = [{
                    EmpStatusID: 'A', EmpStatus: 'Active'
                }, {
                    EmpStatusID: 'I', EmpStatus: 'Inactive'
                }];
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
        //var searchUserGroupCtrl = $("#subgroupComboBox").data("kendoComboBox");
        //searchUserGroupCtrl.select(0);
    }


    $scope.EmployeeLawFirmComboBoxChange = function (e) {

        var employeeOffice = localStorageService.get("employeeOffice");
        if (typeof $scope.EmployeeLawFirmCtrl.selectedIndex === 'undefined' || $scope.EmployeeLawFirmCtrl.selectedIndex === -1 || $scope.EmployeeLawFirmCtrl.value() === "") {
            $scope.EmployeeLawFirmCtrl.selectedIndex = -1;
            $scope.EmployeeLawFirmCtrl.value("");

            $scope.EmployeeOfficeCtrl.setDataSource();
            //$scope.EmployeeOfficeCtrl.dataSource.add({
            //    Office: "Must Select Division First", OfficeID: "0"
            //});
            $scope.EmployeeOfficeCtrl.select(0);
        }
        else {
            var companyID = $('#employeeLawFirmComboBox').data("kendoComboBox").value();
            if (companyID == 0) {
                $scope.EmployeeOfficeCtrl.setDataSource();
                //$scope.EmployeeOfficeCtrl.dataSource.add({
                //    Office: "Must Select Division First", OfficeID: "0"
                //});
                $scope.EmployeeOfficeCtrl.select(0);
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
                $scope.EmployeeOfficeCtrl.input.attr("placeholder", "No Selection");
                $scope.EmployeeOfficeCtrl.value("");
                if (employeeOffice != null && employeeOffice != "undefined")
                    $('#employeeOfficeComboBox').data("kendoComboBox").text(employeeOffice);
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
                //$scope.rateOfficeCtrl.refresh();
                $scope.rateOfficeCtrl.input.attr("placeholder", "No Selection");
                $scope.rateOfficeCtrl.value("");
            }
        }



        $('#TimekeeperName').val("");
        $('#TimekeeperInitials').val("");

    }

    $scope.rateTKCatCodeComboBoxChange = function (e) {
        $scope.rateDetailCompanySourceNew.at(0).TimekeeperCategoryCode = this.dataItem(e.item.index()).TimekeeperCategoryCode;
        $scope.rateDetailCompanySourceNew.at(0).dirty = true;
    }

    $scope.rateDivisionComboBoxChange = function (e) {

        if (typeof $scope.rateDivisionCtrl.selectedIndex === 'undefined' || $scope.rateDivisionCtrl.selectedIndex === -1 || $scope.rateDivisionCtrl.value() === "") {
            $scope.rateDivisionCtrl.selectedIndex = -1;
            $scope.rateDivisionCtrl.value("");
        }
        else {
            var divisionID = $('#rateDivision').data("kendoComboBox").value();
            if (divisionID == 0) {
                $scope.rateDivisionOfficeCtrl.setDataSource();
                $scope.rateLOBCtrl.setDataSource();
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
                var sourceLOB = {
                    transport: {
                        read: {
                            url: lawfirmLOBAPI,
                            data: {
                                iEnvID: localStorageService.get("userProfileData").EnvId,
                                iMatterId: -1,
                                iDivisionId: divisionID
                            }
                        }
                    }
                };

                $scope.rateLOBCtrl.setDataSource(sourceLOB);
                $scope.rateLOBCtrl.refresh(sourceLOB);
                $scope.rateLOBCtrl.input.attr("placeholder", "No Selection");
                $scope.rateLOBCtrl.dataSource.insert(0, {
                    LineOfBusinessDesc: "All", LineOfBusinessCode: "0"
                });
                $scope.rateLOBCtrl.select(0);





            }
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
            //$scope.rateEmployeeCtrl.dataSource.insert(0, {
            //    EmployeeName: "No Selection", EmployeeID: "0"
            //});
            $scope.rateEmployeeCtrl.select(0);
        }
    }

    $scope.rateEmployeeComboBoxSelect = function (e) {
        $('#TimekeeperInitials').val(this.dataItem(e.item.index()).EmployeeCD);
        $('#TimekeeperName').val(this.dataItem(e.item.index()).EmployeeName);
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
        //var selectedRow = $scope.theGrid.select();
        //var item = $scope.theGrid.dataSource.getByUid(selectedRow[0].dataset.uid);
        //item.set('DeclineNotes', declineNotesTextArea[0].value);
    }

    $(window).resize(function (event) {
        //if (typeof $('#LawFirmName')[0] !== 'undefined') {
        //    $('#LawFirmName').width(CalculateWidth($('#LawFirmName'), $('#Addr3')));
        //}
        //else if (typeof $('#OfficeName')[0] !== 'undefined') {
        //    $('#OfficeName').width(CalculateWidth($('#OfficeName'), $('#officeAddr3')));
        //}
        //else if (typeof $('#UserGroupCode')[0] !== 'undefined')
        //{
        //    var width = CalculateWidth($($('#UserGroupCode')[0].parentElement), $('#LastName')) + 10;
        //    $($('#UserGroupCode')[0].parentElement).width(width);
        //    $('#UserGroupCode').width(width);
        //}
    });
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
                else { return true; }
            },
            //kamini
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
                    if ((input.is("[name='YearsOfExperience']")) && UserGroupVal1 === 'TIMEKEEPER' && input[0].value <= "0") {
                        return false;
                    }

                    return true;
                }
                else { return true; }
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
            dateValidation: "Invalid date format",
            dateSelectionRequired: "Selection required",
            dateMaxValidation: "Date should not be greater than today's date",
            YearsOfExperienceValidation: "Selection Required"
        }
    }).data("kendoValidator");

    $scope.tkRateValidator = $("#addRateListView").kendoValidator({
        rules: {
            selectionRequired: function (input) {
                if ((input.is("[name='rateLawFirmComboBox']") ||
                    input.is("[name='rateOfficeComboBox']") ||
                    input.is("[name='rateEmployeeComboBox']") ||
                    input.is("[name='HourlyRate']")) && input[0].value === "") {
                    return false;
                }

                return true;
            },
            selectionDivRequired: function (input) {
                if (input.is("[name='rateDivision']") && $scope.ParentCompanyName.toUpperCase() === "PMAIC" && input[0].value === "") {
                    if ($('#rateMatterID')[0].value === "0") {
                        return false;
                    }
                }
                return true;
            },
            effectivedateRequired: function (input) {
                if (input.is("[name='rateEffectiveDate']") && input[0].value === "") {
                    return false;
                }

                return true;
            },
            effectiveDateFormatValidation: function (input) {
                if (input.is("[name='rateEffectiveDate']") && input[0].value !== "" && !isValidDate(input[0].value)) {
                    return false;
                }

                return true;
            },

            expirationdateRequired: function (input) {
                if (input.is("[name='ExpirationDate']") && input[0].value === "") {
                    return false;
                }

                return true;
            },
            expirationDateFormatValidation: function (input) {
                if (input.is("[name='ExpirationDate']") && input[0].value !== "" && !isValidDate(input[0].value)) {
                    return false;
                }

                return true;
            },
            //effectiveDateRange: function (input) {

            //    if (input.is("[name='rateEffectiveDate']") && $('#rateEffectiveDate')[0].value !== "" && $('#rateEffectiveDate')[0].value !== undefined &&
            //        $('#ExpirationDate')[0].value !== "" && $('#ExpirationDate')[0].value !== undefined) {

            //        if (kendo.parseDate($('#rateEffectiveDate')[0].value) > kendo.parseDate($('#ExpirationDate')[0].value))
            //            return false;
            //    }

            //    return true;
            //},
            expirationDateRange: function (input) {

                if (input.is("[name='ExpirationDate']") && $('#rateEffectiveDate')[0].value !== "" && $('#rateEffectiveDate')[0].value !== undefined &&
                    $('#ExpirationDate')[0].value !== "" && $('#ExpirationDate')[0].value !== undefined) {

                    if (kendo.parseDate($('#rateEffectiveDate')[0].value) > kendo.parseDate($('#ExpirationDate')[0].value))
                        return false;
                }

                return true;
            },
            tkCategoryCodeValidation: function (input) {
                if (input.is("[id='rateTKCategoryCode']") && input[0].value === "") {
                    return false;
                }
                return true;
            },
            selectionLOBRequired: function (input) {
                if ($scope.ParentCompanyName.toUpperCase() === "AIG ZEUS" && input.is("[name='rateLOB']") && input[0].value === "" && $('#rateMatterID')[0].value === "0") {
                    return false;
                }
                return true;
            },
        },
        messages: {
            selectionRequired: "Selection required",
            selectionDivRequired: "Selection required",
            effectivedateRequired: "Effective date is required",
            effectiveDateFormatValidation: "Effective date format is not correct (MM/DD/YYYY)",

            expirationdateRequired: "Expiration date is required",
            expirationDateFormatValidation: "Expiration date format is not correct (MM/DD/YYYY)",
            //effectiveDateRange: "Effective date can not be greater than the Expiration date.",
            expirationDateRange: "Expiration date can not be less than the Effective date.",

            tkCategoryCodeValidation: "Timekeeper Category Code is required",
            selectionLOBRequired: "Selection required"
            //folobValidation: "LOB type is required"
        }
    }).data("kendoValidator");

    angular.element(document).ready(function () {

        //$('#addLawfirmBtn').kendoTooltip({
        //    content: function (e) {
        //        var target = e.target;
        //        return 'Add a New law Firm';
        //    }
        //});
        //$('#addOfficeBtn').kendoTooltip({
        //    content: function (e) {
        //        var target = e.target;
        //        return 'Add a New Office';
        //    }
        //});
        //$('#addEmployeeBtn').kendoTooltip({
        //    content: function (e) {
        //        var target = e.target;
        //        return 'Add a New Employee';
        //    }
        //});
        //$('#addRateBtn').kendoTooltip({
        //    content: function (e) {
        //        var target = e.target;
        //        return 'Add New Timekeeper Rate';
        //    }
        //});

        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        var searchFormId = Ids.split(',')[0].split("|");

        if (Ids !== "Lawfirm" && searchFormId.length > 0) {
            $("#timekeeper").val(searchFormId[0]);
            $("#userid").val(searchFormId[1]);
            setTimeout(function () {
                $('#submitButton').trigger('click');
            });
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



    //////////// Lawfirm document tab ////////////
    $scope.files = null;
    $scope.uploadButtonTemplate = $("#templateUploadBtn").html();

    $scope.onRemove = function (e) {
        $.each($scope.files, function (index, item) {
            if ($scope.files != null && item.name == e.files[0].name)
                $scope.files.splice(index, 1);
        });
        if ($scope.files != null && $scope.files.length == 0)
            $scope.files = null;

        var filesUpl = $("#filesLFDocs_" + $scope.RowUId).data("kendoUpload");
    }

    $scope.onError = function (e) {
    }

    $scope.onSelect = function (e) {
        $scope.filesizeinbytes = e.files[0].size;
        return CheckFileExtension(e);
    }

    $scope.onComplete = function (e) {
        e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
    }
    $scope.onProgress = function (e) {

    }
    $scope.onCancel = function (e) {

    }
    $scope.onSuccess = function (e) {
        e.size = 2000;
    }
    var message = "";

    $scope.onUpload = function (e) {
        var xhr = e.XMLHttpRequest;
        if (xhr) {
            xhr.addEventListener("readystatechange", function (e) {
                if (xhr.readyState == 1 /* OPENED */) {
                    CheckJWTExpirationAndIssueNewToken(); //LSS-7559
                    var userProfileData = localStorageService.get("userProfileData");
                    if (userProfileData !== undefined && userProfileData !== null)
                        xhr.setRequestHeader('Authorization', "Bearer " + userProfileData.Token);
                }
            });
        }
    }

    $scope.setFiles = function (element) {
        $scope.$apply(function (scope) {
            // Turn the FileList object into an Array
            $scope.files1 = []
            for (var i = 0; i < element.files.length; i++) {
                $scope.files1.push(element.files[i])
            }
            formData.append("file", $scope.files1[0]);
        });
    };

    function setFilesPro(e) {
        $scope.files = null;
        $scope.files = []
        for (var i = 0; i < e.files.length; i++) {
            $scope.files.push(e.files[i])
            if (($scope.files[i].size / 1024) / 1024 > 1) {
                $scope.files[0].size = (($scope.files[i].size / 1024) / 1024).toFixed(2) + " MB";
            }
            else if ($scope.files[i].size > 1000) {
                $scope.files[i].size = ($scope.files[i].size * 0.001).toFixed(2) + " KB"
            }
            else
                $scope.files[i].size = $scope.files[i].size + " bytes"
        }

    };

    function CheckFileExtension(e) {
        var isValid = true;
        var files = e.files;
        if (files !== null) {
            var extension = files[0].extension;
        }
        isFileSelected = true;
        setFilesPro(e);
        $scope.FileIcon = addExtensionClass(extension);
        var message = "";
        if (FileFilter.indexOf(e.files[0].extension.toLowerCase()) == -1) {
            message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension<br />'
            setTimeout(function () {
                showLssNotification('', message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;

        }
        else if (($scope.filesizeinbytes > FileMaxSize) == 1) {
            message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
            setTimeout(function () {
                showLssNotification("", message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;
        }


        return isValid;
    }

    function addExtensionClass(extension) {
        switch (extension.toLowerCase()) {
            case '.jpg':
            case '.img':
            case '.png':
            case '.gif':
                return "img-file";
            case '.doc':
            case '.docx':
                return "doc-file";
            case '.ppt':
            case '.pptx':
                return "ppt-file";
            case '.xls':
            case '.xlsx':
                return "xls-file";
            case '.pdf':
                return "pdf-file";
            case '.zip':
            case '.rar':
                return "zip-file";
            default:
                return "default-file";
        }
    }

    $scope.SaveLawfirmDocuments = function () {
        var FirstName = localStorageService.get("userProfileData").FirstName;
        var LastName = localStorageService.get("userProfileData").LastName;
        $scope.Subject = FirstName + ' ' + LastName + ' ' + "has Uploaded the document";
        if ($scope.files == "Files") {
            $scope.files = null;
        }
        if ($scope.files == null) {
            showLssNotification('', $scope.Labels.FileReq, 'Error');
            return false;
        }
        var title = $("#DocumentName_" + $scope.RowUId).val();
        var keywords = $("#Keywords_" + $scope.RowUId).val();
        var authorBy = $("#AuthorBy_" + $scope.RowUId).val();
        var datepicker = $("#AuthoredDate_" + $scope.RowUId).data("kendoDatePicker");
        var value = datepicker.value();
        var dtAuthoredDate = kendo.toString(value, "MM/dd/yyyy");
        var fileDescription = $("#FileDescription_" + $scope.RowUId).val();
        var fileName = "";
        var fileBytes = 0;
        var foldNumber = 0;

        if (foldNumber === "") foldNumber = 0;

        var fileContentType = "";
        var fileContentLength = 0;
        var fileExtension = "";
        if ($scope.files != null) {
            fileName = $scope.files[0].name;
            fileName = fileName.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
            fileBytes = $scope.files[0].size;
            fileContentType = $scope.files[0].rawFile.type;
            if (fileContentType === "" && $scope.files[0].extension === ".msg") { fileContentType = "application/x-msg"; }
            fileContentLength = $scope.filesizeinbytes;
            var len = $scope.files[0].extension.length;
            fileExtension = ($scope.files[0].extension).substring(1, len);
            var d = new Date();
            $scope.uploaddtm = d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear();
            var body = FirstName + ' ' + LastName + ' ' + "has Uploaded the document" + ' ' + fileName + ' ' + "on" + ' ' + $scope.uploaddtm;
            $scope.EmailBody = body;
        }
        else {

            var title = "";
            var keywords = "";
            var authorBy = "";
            var datepicker = "";
            var dtAuthoredDate = "";
            var fileDescription = "";
        }
        $http.post(insertLawfirmDocumentAPI, formData,
            {
                withCredentials: false,
                headers: { 'Content-Type': undefined },
                transformRequest: angular.identity,
                params: {
                    iEnvId: profileData.EnvId, iLawfirmId: $scope.LfId, iFoldNum: foldNumber, sDocName: title,
                    sFileName: fileName, sAuthorName: authorBy, sFileDesc: fileDescription, sFileKeywords: keywords,
                    iUserId: profileData.EmployeeId, sContent_Type: fileContentType,
                    iContent_Length: fileContentLength, sDoc_Type: 'LFD', sAUTHORED_DT: dtAuthoredDate,
                    sFile_Ext: fileExtension, iEmpid: profileData.EmployeeId, iLiseq: 0
                }
            })
            .success(function (result) {
                if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                    $scope.GetToEmailAddress();
                }
                localStorageService.add("cDirty", 'false');
                showLssNotification('', $scope.Labels.SaveMessage, 'success');
                $scope.showLFDocsGrid = true;
                $scope.showAddDocument = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
                $scope.SetLawfirmDocsInfoSource();
            })
            .error(function (result) {
                showLssNotification('', result.responseText, 'Error');
            });
        $(".k-widget.k-upload").find("ul").remove();
        $scope.files = "Files";
    }
    $scope.GetToEmailAddress = function () {
        $.ajax({
            url: GetToEmailAddressAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
            },
            dataType: "json",
            async: true,
            autoBind: false,
            success: function (result) {
                $scope.Emailaddress = '';
                for (var i = 0; i < result.length; i++) {
                    $scope.Emailaddress += result[i].EmailAddress + ";";
                }
                sendmail($scope.LfId, $scope.Subject, $scope.EmailBody);
            }
        });
    }

    function sendmail(LfId, sSubject, body) {
        $.ajax({
            url: senduploaddocumentmail,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iEmpId: localStorageService.get("userProfileData").EmployeeId,
                sCompanyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
                sUserEmail: $scope.Emailaddress,
                sbody: $scope.EmailBody,
                firmid: $scope.LfId,
                sSubject: $scope.Subject,
            },
            dataType: "json",
            success: function (result) {

            }
        });
    }

    $scope.openLawFirmDoc = function (DocmanId, VerNo, LawFid, LawFirmDocId) {
        $http({
            method: 'GET',
            cache: false,
            url: "" + openLawFirmDocumentAPI + "?iEnvId=" + profileData.EnvId + "&iVersionNum=" + VerNo + "&LawFirmId=" + LawFid + "&LawFirmDocId=" + LawFirmDocId,
            responseType: 'arraybuffer',
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        }).success(function (data, status, headers) {
            var octetStreamMime = 'application/octet-stream';
            var success = false;
            var FirstName = localStorageService.get("userProfileData").FirstName;
            var LastName = localStorageService.get("userProfileData").LastName;
            $scope.Subject = FirstName + ' ' + LastName + ' ' + "has Downloaded the document";
            var d = new Date();
            $scope.downloaddtm = d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear();
            // Get the headers
            headers = headers();
            var info = headers['content-type'].split("|");
            //info[0].replace(/^^/g, ' ');
            var filename = info[0].split("^^").join(" ").replace(/&/gi, '(').replace(/!/gi, ')').replace(/%/gi, ',').replace('**', ';') || 'download.bin';
            var contentType = info[1] || octetStreamMime;
            var body = FirstName + ' ' + LastName + ' ' + "has Downloaded the document" + ' ' + filename + ' ' + "on" + ' ' + $scope.downloaddtm;
            $scope.EmailBody = body;
            try {
                console.log(filename);
                // Try using msSaveBlob if supported
                console.log("Trying saveBlob method ...");
                var blob = new Blob([data], { type: contentType });
                if (navigator.msSaveBlob)
                    navigator.msSaveBlob(blob, filename);
                else {
                    // Try using other saveBlob implementations, if available
                    var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                    if (saveBlob === undefined) throw "Not supported";
                    saveBlob(blob, filename);
                }
                console.log("saveBlob succeeded");
                success = true;
            } catch (ex) {
                console.log("saveBlob method failed with the following exception:");
                console.log(ex);
            }

            if (!success) {
                // Get the blob url creator
                var urlCreator = webkitURL;
                if (urlCreator) {
                    // Try to use a download link
                    var link = document.createElement('a');
                    if ('download' in link) {
                        try {
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], { type: contentType });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);
                            link.setAttribute("download", filename);
                            var event = document.createEvent('MouseEvents');
                            event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                            link.dispatchEvent(event);
                            console.log("Download link method with simulated click succeeded");
                            success = true;

                        } catch (ex) {
                            console.log("Download link method with simulated click failed with the following exception:");
                            console.log(ex);
                        }
                    }

                    if (!success) {
                        try {
                            console.log("Trying download link method with window.location ...");
                            var blob = new Blob([data], { type: octetStreamMime });
                            var url = urlCreator.createObjectURL(blob);
                            window.location = url;
                            console.log("Download link method with window.location succeeded");
                            success = true;
                        } catch (ex) {
                            console.log("Download link method with window.location failed with the following exception:");
                            console.log(ex);
                        }
                    }

                }
            }

            if (!success) {
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }
            if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                $scope.GetToEmailAddress();
            }

        }).error(function (data, status) {
            console.log("Request failed with status: " + status);
        });

    }

    $scope.lfDocCancel = function () {
        $("#FileDescription_" + $scope.RowUId).val(null);
        $("#DocumentName_" + $scope.RowUId).val(null);
        $("#AuthorBy_" + $scope.RowUId).val(null);
        $("#Keywords_" + $scope.RowUId).val(null);
        $("#AuthoredDate_" + $scope.RowUId).data("kendoDatePicker").value(null);
        $(".k-widget.k-upload").find("ul").remove();
        $scope.files = "Files";
        $scope.showLFDocsGrid = true;
        $scope.showAddDocument = false;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    ////////////// Lawfirm Document tab end /////////////////////////


}]);
