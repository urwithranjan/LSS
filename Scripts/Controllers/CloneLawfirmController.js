lssMvcApp.controllerProvider.register("CloneLawfirmCtrl", ['$scope', '$compile', '$filter', 'commonLssService', 'lssAPIFactory', '$timeout', function ($scope, $compile, $filter, commonLssService, lssAPIFactory, $timeout) {
    updateTokens();

    commonLssService.setTitle("Clone LawFirm");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("AdminLawfirm");
    var profileData = localStorageService.get("userProfileData");
    $scope.originLawfirm = null;
    $scope.destinationLawfirm = null;
    $scope.destinationLawfirmName = null;
    $scope.showNewLawFirm = false;
    $scope.disableLawfirm = false;
    $scope.originOffice = null;
    $scope.destinationOffice = null;
    $scope.destinationOfficeName = null;
    $scope.showNewOffice = false;
    $scope.disableOffice = false;
    $scope.showLawfirmPanel = true;
    $scope.showOfficePanel = false;
    $scope.showEmployeePanel = false;
    $scope.showMatterPanelbar = false;
    $scope.isTaxReq = false;
    $scope.DisplayDiversity = false;
    $scope.AllowCloneMatter = false;
    $scope.selectedOriginMatters = "";
    $scope.FirmOfficeMattersCount = 0;

    $.ajax({
        url: getsystemparentcoAPI,
        async: false,
        data: {
            envId: localStorageService.get("userProfileData").EnvId
        },
        dataType: "json",
        success: function (data) {
            $scope.DisplayDiversity = data[0].DISPLAYDIVERSITYFIELDIND == "Y" ? true : false;
            $scope.AllowCloneMatter = data[0].ALLOW_CLONE_MATTER == "Y" ? true : false;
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

    $scope.isdiversityforEmployeeNotRequired = false;
    if ($scope.ParentCompanyName.toUpperCase().indexOf("INTACT") >= 0) {
        $scope.isdiversityforEmployeeNotRequired = true;
    }

    var panelBar = $("#panelbar").kendoPanelBar().data("kendoPanelBar");
    var officePanelbar = $("#officePanelbar").kendoPanelBar().data("kendoPanelBar");
    var employeePanelbar = $("#employeePanelbar").kendoPanelBar().data("kendoPanelBar");

    $scope.listViewTemplateLawFirm = $("#templateLawFirm").html();
    $scope.listViewEditTemplateLawFirm = $("#editTemplateLawFirm").html();

    $scope.listViewTemplateOffice = $("#templateOffice").html();
    $scope.listViewEditTemplateOffice = $("#editTemplateOffice").html();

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
            controlObj.Address1 = $('#Addr1');
            controlObj.Address2 = $('#Addr2');
            controlObj.Address3 = $('#Addr3');
            controlObj.City = $('#City');
            controlObj.State = $('#stateCtrl').data('kendoComboBox');
            controlObj.PostalCode = $('#PostalCode');
            controlObj.Country = $('#countryCtrl').data('kendoComboBox');
            controlObj.pageName = 'DIVISION';
            controlObj.Address1Class = ".input-Addr1";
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
        controlObj.pageId = $("#LFOC");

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
        if (formType === 'LAWFIRM') {
            editedAddress = $("#Addr1").val() + $("#Addr2").val() + $("#Addr3").val() + $("#City").val() + $('#stateCtrl').data('kendoComboBox').value() + $('#countryCtrl').data('kendoComboBox').text() + $("#PostalCode").val();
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

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    if (systemParentCoOptions[0].TAXIDREQIND == "Y") $scope.isTaxReq = true;

    $scope.checkboxModel = {
        AddAnotherLawFirm: false,
        AddLawFirmOffice: false,
        AddAnotherOffice: true,
        AddLawFirmOfficeEmployees: false,
        AddAnotherEmployee: false,
        AddTkRates: true,
        AddMatters: false
    };

    $scope.sourcePayType = new kendo.data.DataSource({
        type: "json",
        data: localStorageService.get("commondata").PayType
    });

    $scope.sourceCountry = new kendo.data.DataSource({
        type: "json",
        data: localStorageService.get("commondata").Country
    });

    SetFocus('OriginLawFirmComboBox', 1000, 2);
    $scope.sourceCulture = new kendo.data.DataSource({
        type: "json",
        data: localStorageService.get("commondata").Culture
    });

    $scope.sourceMHRating = new kendo.data.DataSource({
        type: "json",
        data: localStorageService.get("commondata").MHRating
    });

    $scope.sourceLawfirmType = new kendo.data.DataSource({
        type: "json",
        data: localStorageService.get("commondata").LawfirmType
    });

    $scope.addLawFirmDataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', lawfirmAPI,
                    {
                        envID: profileData.EnvId,
                        companyID: profileData.CompanyId,
                        companyCode: profileData.CompanyTypeCode
                    })
                    .success(function (result) {
                        options.success(result);
                        $('#OriginLawFirmComboBox').data("kendoComboBox").list.width("auto");
                    })
                    .error(function (result) {
                        options.error(result);
                    });
            }
        },
        schema: {
            model: { id: "LawFirmID" }
        }
    });

    $scope.destLawFirmDataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', lawfirmAPI,
                    {
                        envID: profileData.EnvId,
                        companyID: profileData.CompanyId,
                        companyCode: profileData.CompanyTypeCode
                    })
                    .success(function (result) {
                        options.success(result);
                        $('#DestinationLawFirmComboBox').data("kendoComboBox").list.width("auto");
                    })
                    .error(function (result) {
                        options.error(result);
                    });
            }
        },
        schema: {
            model: { id: "LawFirmID" }
        },
        requestEnd: function (e) {
            var newSource = new kendo.data.DataSource();
            newSource.data(e.response);
            newSource.insert(0, {
                LawFirm: "New Law Firm", LawFirmID: "0"
            });
            var destinationLawFirmComboBox = $('#DestinationLawFirmComboBox').data("kendoComboBox");
            destinationLawFirmComboBox.setDataSource(newSource);
        }
    });

    $scope.cloneLawfirm = function () {
        if ($scope.originLawfirm != null && $scope.originLawfirm != "") {
            var originLawfirmItems = $scope.addLawFirmDataSource.get($scope.originLawfirm);
            if (typeof originLawfirmItems == 'undefined') {
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.OriginLawfirmMsg);
                return false;
            }
            else {
                $scope.originLawfirmName = originLawfirmItems.LawFirm;
            }
            if ((($scope.destinationLawfirm || "") != "") && ($scope.destinationLawfirm != "0")) {
                $scope.disableLawfirm = true;
                var destinationLawfirmItems = $scope.destLawFirmDataSource.get($scope.destinationLawfirm);
                if (typeof destinationLawfirmItems == 'undefined') {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.DestinationLawfirmMsg);
                    $scope.disableLawfirm = false;
                    return false;
                }
                else {
                    $scope.destinationLawfirmName = destinationLawfirmItems.LawFirm;
                }
            } else {
                $scope.destinationLawfirmName = "";
            }
            $scope.hideInitialMessage = true;
            $scope.addLawfirm();
            SetFocus('LawFirmName', 1000, 1);
        }
        else {
            bootbox.alert({ message: $scope.Labels.NoOriginLawfirm, title: $scope.Labels.LegalSolutionsSuite });
        }
    };

    $scope.cloneOffice = function () {
        if ($scope.originOffice != "") {
            var originOfficeItems = $scope.originOfficeDataSource.get($scope.originOffice);
            if (typeof originOfficeItems == 'undefined') {
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.OriginOfficeMsg);
                return false;
            }
            else {
                $scope.originOfficeName = originOfficeItems.Office;
            }
            if (($scope.destinationOffice != "") && ($scope.destinationOffice != "0")) {
                $scope.disableOffice = true;
                if (typeof $scope.destinationOfficeDataSource !== 'undefined' && $scope.destinationOfficeDataSource.data().length > 0) {
                    var destinationOfficeItems = $scope.destinationOfficeDataSource.get($scope.destinationOffice);
                    if (typeof destinationOfficeItems == 'undefined') {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.DestinationOfficeMsg);
                        $scope.disableOffice = false;
                        return false;
                    }
                    else {
                        $scope.destinationOfficeName = destinationOfficeItems.Office;
                    }
                } else {
                    $scope.destinationOfficeName = "";
                }
            }

            $scope.addOffice();
        }
        else {
            bootbox.alert({ message: $scope.Labels.NoOriginOffice, title: $scope.Labels.LegalSolutionsSuite });
        }
    };

    $scope.clearLawfirms = function () {
        $('#OriginLawFirmComboBox').data("kendoComboBox").select(-1);
        $('#DestinationLawFirmComboBox').data("kendoComboBox").select(-1);
        $scope.originLawfirm = "";
        $scope.destinationLawfirm = "";
    }

    $scope.clearOffices = function () {
        $('#OriginOfficeComboBox').data("kendoComboBox").select(-1);
        $('#DestinationOfficeComboBox').data("kendoComboBox").select(0);
        $scope.originOffice = "";
        $scope.destinationOffice = "";
    }

    $scope.clearEmployees = function () {
        var selectedEmployees = $("tr.k-state-selected");
        for (var i = 0; i < selectedEmployees.length; i++) {
            $(selectedEmployees[i]).removeClass("k-state-selected");
        }
    }

    $scope.ClearMatters = function () {
        $scope.selectedOriginMatters = "";
        $scope.AllOrOpenMatters = "S";

        var originMattersList = $("#MatterGrid").data("kendoGrid");
        var allRows = originMattersList.dataSource.data();

        for (var i = 0; i < allRows.length; i++) {
            var row = $("#MatterGrid").data("kendoGrid").tbody.find("tr[data-uid='" + allRows[i].uid + "']");
            $('#chk' + allRows[i].MatterId).prop('checked', false);
            row.removeClass('k-state-selected');
        }
    }

    $scope.cloneEmployees = function () {
        var originEmpList = $("#originEmpList").data("kendoGrid");

        var selectedRows = originEmpList.select();
        var firstSelectedItem = originEmpList.dataItem(originEmpList.select());
        if (selectedRows.length > 0) {
            $scope.selectedOriginEmployees = '';

            if (firstSelectedItem.EmployeeID == "0") {
                var allRows = originEmpList.dataSource.data();

                for (var i = 1; i < allRows.length; i++) {
                    $scope.selectedOriginEmployees = $scope.selectedOriginEmployees + allRows[i].EmployeeID + '~' + allRows[i].EmployeeName + '|';
                }
            } else {
                for (var i = 0; i < selectedRows.length; i++) {
                    var selectedItem = originEmpList.dataItem(selectedRows[i]);

                    $scope.selectedOriginEmployees = $scope.selectedOriginEmployees + selectedItem.EmployeeID + '~' + selectedItem.EmployeeName + '|';
                }
            }

            $scope.selectedOriginEmployees = $scope.selectedOriginEmployees.slice(0, -1);
            if ($("#ApprovedY")[0].checked)
                $scope.copyRatesAsApproved = 'Y~Approved';
            else
                $scope.copyRatesAsApproved = 'N';

            $.ajax({
                url: employeeRatesToCopyAPI,
                data: {
                    destinationFirmID: $scope.destinationLawfirm,
                    destinationFirmOfficeID: $scope.destinationOffice,
                    selectedOriginEmployees: $scope.selectedOriginEmployees,
                    copyRatesAsApproved: $scope.copyRatesAsApproved
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    if (result == "0") {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.EmployeesAndRatesSaved);
                        $scope.clearEmployees();
                        $scope.destinationEmpDataSource.read();
                    }
                    else {
                        bootbox.alert({ message: $scope.Labels.NoEmployeeFound, title: $scope.Labels.LegalSolutionsSuite });
                        $scope.destinationEmpDataSource.read();
                    }

                    if ($scope.checkboxModel.AddMatters && $scope.FirmOfficeMattersCount > 0) {
                        $scope.showMatterPanelbar = true;
                        $scope.showEmployeePanel = false;
                        $scope.prepareMatterPanel();
                    }
                }
            });
        } else {
            var msgtext = 'Please select valid employee to clone';

            bootbox.dialog({
                message: msgtext,
                title: $scope.Labels.LegalSolutionsSuite,
                buttons: {
                    Yes: {
                        label: 'Okay',
                        callback: function () {
                            return true;
                        }
                    },
                    No: {
                        label: 'Cancel',
                        callback: function () {
                            return true;
                        }
                    }
                }
            });

            if ($scope.checkboxModel.AddMatters && $scope.FirmOfficeMattersCount > 0) {
                $scope.showMatterPanelbar = true;
                $scope.showEmployeePanel = false;
                $scope.prepareMatterPanel();
            }
        }
    }
    $scope.SelectOpenMatters = function () {
        $scope.selectedOriginMatters = "";
        var originMattersList = $("#MatterGrid").data("kendoGrid");
        var allRows = originMattersList.dataSource.data();

        for (var i = 0; i < allRows.length; i++) {
            var row = $("#MatterGrid").data("kendoGrid").tbody.find("tr[data-uid='" + allRows[i].uid + "']");
            if (allRows[i].MatterStatus.toUpperCase() !== "CLOSED") {
                $scope.selectedOriginMatters = $scope.selectedOriginMatters + ',' + allRows[i].MatterId;
                $('#chk' + allRows[i].MatterId).prop('checked', true);
                row.addClass('k-state-selected');
            }
            else {
                $('#chk' + allRows[i].MatterId).prop('checked', false);
                row.removeClass('k-state-selected');
            }
        }
    }

    $scope.SelectAllMatters = function () {
        $scope.selectedOriginMatters = "";
        var originMattersList = $("#MatterGrid").data("kendoGrid");
        var allRows = originMattersList.dataSource.data();

        for (var i = 0; i < allRows.length; i++) {
            var row = $("#MatterGrid").data("kendoGrid").tbody.find("tr[data-uid='" + allRows[i].uid + "']");
            $scope.selectedOriginMatters = $scope.selectedOriginMatters + ',' + allRows[i].MatterId;
            $('#chk' + allRows[i].MatterId).prop('checked', true);
            row.addClass('k-state-selected');
        }
    }

    $scope.CloneMatters = function () {
        var originMattersList = $("#MatterGrid").data("kendoGrid");
        var selectedRows = originMattersList.select();

        if ($scope.AllOrOpenMatters === "S") {
            $scope.selectedOriginMatters = "";
            for (var i = 0; i < selectedRows.length; i++) {
                $scope.selectedOriginMatters = $scope.selectedOriginMatters + ',' + originMattersList.dataItem(selectedRows[i]).MatterId;
            }
        }

        if ($scope.selectedOriginMatters.charAt(0) === ',')
            $scope.selectedOriginMatters = $scope.selectedOriginMatters.slice(1, $scope.selectedOriginMatters.length);

        if ($scope.selectedOriginMatters !== "") {
            $.ajax({
                url: CloneLawFirmMatters,
                data: {
                    iEnvID: profileData.EnvId,
                    MatterIds: $scope.selectedOriginMatters,
                    iCompanyId: $scope.destinationLawfirm,
                    iOfficeId: $scope.destinationOffice
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    if (result == "0") {
                        $scope.ClearMatters();
                        showLssMessage($scope.Labels.LegalSolutionsSuite, 'Selected matters cloned successfully');
                        $scope.backToPreviousStage();
                    }
                    else {
                        bootbox.alert({ message: 'No matters available to clone', title: $scope.Labels.LegalSolutionsSuite });
                    }
                }
            });
        }
        else {
            bootbox.alert({ message: 'No Matters Selected for cloning', title: $scope.Labels.LegalSolutionsSuite });
            return;
        }
    }

    $scope.cleanUpAfterAddLawfirm = function () {
        $scope.lawFirmListViewClosing();
        $scope.addLawfirmListView.remove($scope.addLawfirmListView.element.children().first());
    }

    $scope.cleanUpAfterAddOffice = function () {
        $scope.lawFirmListViewClosing();
        $scope.addOfficeListView.remove($scope.addOfficeListView.element.children().first());
    }

    $scope.backToPreviousStage = function () {
        $scope.showLawfirmPanel = true;
        $scope.showOfficePanel = false;
        $scope.showEmployeePanel = false;
        $scope.showMatterPanelbar = false;
        $scope.showNewLawFirm = false;
        $scope.showNewOffice = false;
        $scope.showNewEmployee = false;
        $scope.showNewRate = false;
        $scope.clearLawfirms();
    }

    $scope.prepareOfficePanel = function () {

        $scope.originOfficeDataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    lssAPIFactory.lssAPIConnect('GET', lawfirmOfficeAPI,
                        {
                            EnvID: profileData.EnvId,
                            DivID: $scope.originLawfirm,
                            EmpCode: profileData.EmployeeId
                        })
                        .success(function (result) {
                            if (result.length > 0) {
                                $scope.showLawfirmPanel = false;
                                $scope.showOfficePanel = true;
                            } else {
                                bootbox.alert({ message: $scope.Labels.LawfirmNotHavingOffices, title: $scope.Labels.LegalSolutionsSuite });
                            }
                            options.success(result);
                        })
                        .error(function (result) {
                            options.error(result);
                        });
                }
            },
            schema: {
                model: { id: "OfficeID" }
            }
        });

        $('#OriginOfficeComboBox').data("kendoComboBox").setDataSource($scope.originOfficeDataSource);
        $('#OriginOfficeComboBox').data("kendoComboBox").value("");

        $scope.destinationOfficeDataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    lssAPIFactory.lssAPIConnect('GET', lawfirmOfficeAPI,
                        {
                            EnvID: profileData.EnvId,
                            DivID: $scope.destinationLawfirm,
                            EmpCode: profileData.EmployeeId
                        })
                        .success(function (result) {
                            result.unshift({
                                "OfficeID": "0", "Office": "New Office"
                            });
                            options.success(result);
                        })
                        .error(function (result) {
                            options.error(result);
                        });
                }
            },
            schema: {
                model: { id: "OfficeID" }
            }
        });
        $('#DestinationOfficeComboBox').data("kendoComboBox").setDataSource($scope.destinationOfficeDataSource);
        $('#DestinationOfficeComboBox').data("kendoComboBox").value("");
    }

    // Prepare matter panel Start
    $scope.prepareMatterPanel = function () {
        $scope.MatterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('Assure Legal Clone Matter Grid', 'MatterGrid'));
        $scope.MatterGridDataSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getLawFirmMattersToClone,
                    dataType: "json",
                    type: 'POST',
                    contentType: 'application/json; charset=utf-8',
                },
                parameterMap: function (data, type) {
                    $scope.gridData = $scope.takeGridData(data);
                    return JSON.stringify($scope.gridData);
                }
            },
            serverPaging: false,
            serverFiltering: true,
            schema: {
                model: {
                    id: "",
                    fields: {
                        MatterId: { type: "string" },
                        MatterName: { type: "string" },
                        MatterStatus: { type: "string" }
                    }
                },
                total: function (response) {
                    if (response == null)
                        return 0;
                    else
                        //bootbox.alert({ message: 'Cannot copy Matters because Originating Law firm office does not have any Matters associated with it.', title: $scope.Labels.LegalSolutionsSuite });
                        return response.length;
                }
            },
            pageSize: 100,

        });
        $scope.MatterGridOptions.dataBound = function (e) {
            commonLssService.CheckGrid('LSS Clone Matter Grid Export', 'CloneMatterGrid');
        }

        $scope.takeGridData = function (data) {
            return {
                iEnvID: profileData.EnvId,
                iCompanyId: $scope.originLawfirm,
                iOfficeId: $scope.originOffice
            };
        };

        $scope.MatterGridOptions.dataSource = $scope.MatterGridDataSource;
        $scope.MatterGridOptions.autoBind = true;
        $scope.MatterGridOptions.scrollable = true;
        $scope.MatterGridOptions.resizable = true;
        $scope.MatterGridOptions.selectable = true;
        $scope.MatterGridOptions.change = MatterGridRowSelect;
        $scope.MatterGridOptions.columns = [
            { field: "", template: kendo.template($("#MatterSelectionTemplate").html()), width: '10px' },
            { field: "MatterId", width: '200px', title: "Matter ID" },
            { field: "MatterName", width: '350px', title: "Matter Name" },
            { field: "MatterStatus", width: '200px', title: "Matter Status" }]

    }
    // End of prepare Matter panel

    function MatterGridRowSelect(arg) {
        $scope.AllOrOpenMatters = "S";
        var row = this.select().closest("tr");
        var grid = $("#MatterGrid").data("kendoGrid");
        var dataItem = grid.dataItem(row);

        if ($('#chk' + dataItem.MatterId).prop('checked')) {
            $('#chk' + dataItem.MatterId).prop('checked', false);
            row.removeClass('k-state-selected');
        }
        else {
            $('#chk' + dataItem.MatterId).prop('checked', true);
            row.addClass('k-state-selected');
        }

        var allRows = $("#MatterGrid").data("kendoGrid").dataSource.data();

        for (var i = 0; i < allRows.length; i++) {
            var row2 = $("#MatterGrid").data("kendoGrid").tbody.find("tr[data-uid='" + allRows[i].uid + "']");
            if ($('#chk' + allRows[i].MatterId).prop('checked'))
                row2.addClass('k-state-selected');
        }
    }

    $scope.MatterSelectEvent = function (dataItem, checkboxModel) {
        $scope.AllOrOpenMatters = "S";
        var row = $("#MatterGrid").data("kendoGrid").tbody.find("tr[data-uid='" + dataItem.uid + "']");
        if (row.hasClass("k-state-selected")) {
            $('#chk' + dataItem.MatterId).prop('checked', false);
            row.removeClass('k-state-selected');
        } else {
            $('#chk' + dataItem.MatterId).prop('checked', true);
            row.addClass('k-state-selected');
        }
    }

    $scope.prepareEmployeePanel = function () {
        $scope.originEmpDataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    lssAPIFactory.lssAPIConnect('GET', lawfirmEmployeeAPI,
                        {
                            iEnvID: profileData.EnvId,
                            iCompanyId: $scope.originLawfirm,
                            iOfficeId: $scope.originOffice
                        })
                        .success(function (result) {
                            if (result.length > 0) {
                                $scope.showOfficePanel = false;
                                $scope.showEmployeePanel = true;
                                if (!$scope.AllowCloneMatter) {
                                    $("#AddMatters").attr('disabled', 'disabled');
                                }
                            } else {
                                bootbox.alert({ message: $scope.Labels.OfficeNotHavingEmployees, title: $scope.Labels.LegalSolutionsSuite });
                            }
                            result.unshift({ "EmployeeID": "0", "EmployeeName": "-- All --" });
                            options.success(result);
                        })
                        .error(function (result) {
                            options.error(result);
                        });
                }
            }
        });

        $("#originEmpList").kendoGrid({
            dataSource: $scope.originEmpDataSource,
            height: 380,
            selectable: "multiple, row",
            columns: [
                { field: "EmployeeName", title: $scope.Labels.EmpPanelOriginEmployees }
            ],
        });

        $scope.destinationEmpDataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    lssAPIFactory.lssAPIConnect('GET', lawfirmEmployeeAPI,
                        {
                            iEnvID: profileData.EnvId,
                            iCompanyId: $scope.destinationLawfirm,
                            iOfficeId: $scope.destinationOffice
                        })
                        .success(function (result) {
                            options.success(result);
                        })
                        .error(function (result) {
                            options.error(result);
                        });
                }
            }
        });

        $("#destinationEmpList").kendoGrid({
            dataSource: $scope.destinationEmpDataSource,
            height: 380,
            columns: [
                { field: "EmployeeName", title: $scope.Labels.EmpPanelDestinationEmployees }
            ],
        });

        $.ajax({
            url: getLawFirmMattersToClone,
            async: false,
            data: JSON.stringify({ iEnvID: profileData.EnvId, iCompanyId: $scope.originLawfirm, iOfficeId: $scope.originOffice }),
            dataType: "json",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            success: function (data) {
                if (data === null) {
                    $scope.FirmOfficeMattersCount = 0;
                }
                else {
                    $scope.FirmOfficeMattersCount = data.length;
                }
            }
        });
    }

    function progressStopLoading() {
        var cloneScreen = $("#cloneScreen");
        kendo.ui.progress(cloneScreen, false);
    };

    function progressStartLoading() {
        var cloneScreen = $("#cloneScreen");
        kendo.ui.progress(cloneScreen, true);
    };

    function gridCoulmns() {
        var columns = [];

        columns[0] = {
            title: " ",
            template: $("#CdDesctemplate").html(),
            width: "300px"
        };
        columns[1] =
        {
            template: $("#Datetemplate").html(),
            title: $scope.Labels.BudgetDate,
            width: "120px"
        };
        columns[2] = {
            template: $("#Amounttemplate").html(),
            title: $scope.Labels.BudgetAmount,
            width: "120px"
        };
        columns[3] = {
            template: $("#Statustemplate").html(),
            title: $scope.Labels.BudgetReview,
            width: "120px"
        };

        return columns;
    };

    $scope.lawfirmDetailCompanySourceNew = new kendo.data.DataSource({
        autoSync: false,
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                progressStartLoading();
                e.data.models[0].LastUpdatedBy = profileData.EmployeeId;
                e.data.models[0].CompanyTypeCode = "L";
                e.data.models[0].LawLocaleId = 1;
                if (e.data.models[0].Status === "") {
                    e.data.models[0].Status = "A";
                }

                if ($scope.stateCtrl !== undefined && $scope.stateCtrl !== null) {
                    e.data.models[0].StateId = $scope.stateCtrl.value();
                }
                var SelectedLFCertiItems = $('#FirmCertitems').data('kendoMultiSelect').value();
                e.data.models[0].LawFirmCertData = [];
                for (var i = 0; i < SelectedLFCertiItems.length; i++) {
                    var ValTK = "" + SelectedLFCertiItems[i];
                    e.data.models[0].LawFirmCertData.push({ LawFirmCertificationID: ValTK })
                }
                var apiTocall = "";
                if (($scope.destinationLawfirm != "") && ($scope.destinationLawfirm != "0")) {
                    apiTocall = updateLawFirmAPI;
                    e.data.models[0].LawfirmID = $scope.destinationLawfirm;
                } else {
                    apiTocall = addLawFirmAPI;
                }

                if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                    e.data.models[0].AddressVerifiedByMelissa = true;
                }
                else {
                    e.data.models[0].AddressVerifiedByMelissa = false;
                }
                e.data.models[0].Addr1 = $("#Addr1").val();
                e.data.models[0].Addr2 = $("#Addr2").val();
                e.data.models[0].Addr3 = $("#Addr3").val();

                $.ajax({
                    url: apiTocall,
                    data: { iEnvId: profileData.EnvId, sEmpNo: null, Lawfirm: JSON.stringify(e.data.models[0]) },
                    dataType: "json",
                    success: function (result) {
                        progressStopLoading();
                        if ((result !== -1) && (result != "False") && (result !== 2)) {
                            if (($scope.destinationLawfirm == "") || ($scope.destinationLawfirm == "0")) {
                                $scope.destLawFirmDataSource.read();
                                $scope.addLawFirmDataSource.read();
                                $scope.destinationLawfirm = result;
                            }
                            showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.ChangesSaved, 'success');
                            if ($scope.checkboxModel.AddLawFirmOffice) {
                                $scope.prepareOfficePanel();
                            }
                        }
                        else if (result == 2) {
                            bootbox.alert({ message: "Law Firm Cloning Entry" + '<br />' + '<br />' + "Given Law Firm Name already exists.", title: "Error" });
                        }
                        else {
                            showLssMessage('', $scope.Labels.ErrorMsg);
                        }
                        $scope.cleanUpAfterAddLawfirm();
                    },
                    error: function (result) {
                        progressStopLoading();
                        showLssMessage('', $scope.Labels.ErrorMsg);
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
                    HighExposure: { type: "boolean" },
                    LawFirmCertData: {}
                }
            }
        }
    });

    $scope.officeDetailCompanySourceNew = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {
                progressStartLoading();
                e.data.models[0].PostalCode = $('#officePostalCode').val();
                e.data.models[0].LastUpdatedBy = profileData.EmployeeId;
                e.data.models[0].CompanyID = $scope.destinationLawfirm;
                e.data.models[0].OfficeID = $scope.destinationOffice;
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

                if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                    e.data.models[0].AddressVerifiedByMelissa = true;
                }
                else {
                    e.data.models[0].AddressVerifiedByMelissa = false;
                }
                e.data.models[0].Addr1 = $("#officeAddr1").val();
                e.data.models[0].Addr2 = $("#officeAddr2").val();
                e.data.models[0].Addr3 = $("#officeAddr3").val();

                var apiTocall = "";
                var apiFlag = false;
                if (($scope.destinationOffice != "") && ($scope.destinationOffice != "0")) {
                    apiTocall = updateLawFirmOfficeAPI;
                    apiFlag = true;
                } else {
                    apiTocall = addLawFirmOfficeAPI;
                    e.data.models[0].PrimaryContact = "";
                    e.data.models[0].AdditionalContact = "";
                    e.data.models[0].BillingContact = "";
                }
                $scope.destOfficeID = e.data.models[0].OfficeID;
                $.ajax({
                    url: apiTocall,
                    data: { iEnvId: profileData.EnvId, sEmpNo: null, LawfirmOffice: JSON.stringify(e.data.models[0]) },
                    dataType: "json",
                    success: function (result) {
                        progressStopLoading();
                        if ((result !== -1) && (result != "False")) {
                            if ((apiFlag) && result.indexOf("#") !== -1) {
                                var msgDXError = "Law Firm Office Information could not be transferred.";
                                msgDXError = msgDXError + "<br/><br/>" + "\u2022" + "  " + result.split("#")[1];
                                bootbox.dialog({
                                    message: msgDXError,
                                    title: "Warning",
                                    buttons: {
                                        Yes: {
                                            label: "Continue",
                                            callback: function () {
                                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.ChangesSaved, 'success');
                                                if ($scope.checkboxModel.AddLawFirmOfficeEmployees) {
                                                    $scope.prepareEmployeePanel();
                                                }
                                                $scope.cleanUpAfterAddOffice();
                                            }
                                        }
                                    }
                                });
                            }
                            else {
                                if (result) {
                                    if (($scope.destOfficeID != "") && ($scope.destOfficeID != "0")) result = $scope.destOfficeID;
                                }
                                $scope.destinationOfficeDataSource.read();
                                $scope.destinationOffice = result;
                                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.ChangesSaved, 'success');
                                if ($scope.checkboxModel.AddLawFirmOfficeEmployees) {
                                    $scope.prepareEmployeePanel();
                                }
                                $scope.cleanUpAfterAddOffice();
                            }
                        }
                        else {
                            showLssMessage('', $scope.Labels.ErrorMsg);
                            $scope.cleanUpAfterAddOffice();
                        }
                    },
                    error: function (result) {
                        progressStopLoading();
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
                    Email: { validation: { email: true, required: true } },
                    AdditionalContact: { type: "string" },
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
                    AccountNo: { type: "string" },
                    CompanyID: { type: "string" },
                    FirmStatusCd: { type: "string" },
                    AllLFOfficesUpdate: { type: "string" },
                    OfficeID: { editable: false, nullable: true },
                    OfficeTypeCD: { type: "string" },
                    RelatedOfficeID: { type: "string" },
                    TransitRoutingNo: { type: "string" }
                }
            }
        }
    });

    $scope.addLawfirm = function () {
        $scope.originLawfirmDetailCompanySource.read();

        $scope.showNewLawFirm = true;
        $scope.preventSearchFromShowing = true;
        $scope.addLawfirmListView = $("#addLawfirmListView").data("kendoListView");
        //$scope.addLawfirmListView.unbind("dataBound");
        $scope.addLawfirmListView.unbind("edit");
        $scope.addLawfirmListView.unbind("cancel");
        //$scope.addLawfirmListView.bind("dataBound", $scope.addLawFirmListViewDataBound);
        $scope.addLawfirmListView.bind("edit", $scope.lawFirmListViewOnEdit);
        $scope.addLawfirmListView.bind("cancel", $scope.lawFirmListViewClosing);
        $scope.checkboxModel.AddAnotherLawFirm = false;
        $scope.checkboxModel.AddLawFirmOffice = false;
        $scope.addLawfirmListView.remove($scope.addLawfirmListView.element.children().first());
        setTimeout(function () {
            $scope.addLawfirmListView.add();
            $scope.addLawfirmListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            $scope.preventSearchFromShowing = false;
        }, 100);
    }

    $scope.addOffice = function () {
        $scope.melissaAddressCount = 0;
        $scope.originOfficeDetailSource.read();

        $scope.showNewOffice = true;
        $scope.preventSearchFromShowing = true;
        $scope.addOfficeListView = $("#addOfficeListView").data("kendoListView");
        $scope.addOfficeListView.unbind("edit");
        $scope.addOfficeListView.unbind("cancel");
        $scope.addOfficeListView.bind("edit", $scope.officeListViewOnEdit);
        $scope.addOfficeListView.bind("cancel", $scope.lawFirmListViewClosing);
        $scope.checkboxModel.AddAnotherLawFirm = false;
        $scope.checkboxModel.AddLawFirmOffice = false;
        $scope.addOfficeListView.remove($scope.addOfficeListView.element.children().first());
        setTimeout(function () {
            $scope.addOfficeListView.add();
            $scope.addOfficeListView.element.find(".edit-buttons").addClass("edit-btns-margin");
            $scope.preventSearchFromShowing = false;
        }, 100);
    }

    $scope.ExpandLawfirmSearchPanel = function () {
        panelBar.select(panelBar.element.children("li")[0]);
        var item = panelBar.select();

        panelBar.expand(item);
    }

    $scope.ExpandOfficeSearchPanel = function () {
        officePanelbar.select(officePanelbar.element.children("li")[0]);
        var item = officePanelbar.select();

        officePanelbar.expand(item);
    }

    $scope.lawFirmListViewClosing = function (e) {
        $scope.melissaAddressCount = 0;
        if (!$scope.preventSearchFromShowing) {
            $scope.ExpandLawfirmSearchPanel();
            $scope.ExpandOfficeSearchPanel();
        }
        $scope.showNewLawFirm = false;
        $scope.showNewOffice = false;
        $scope.disableLawfirm = false;
        $scope.disableOffice = false;
        $scope.$apply();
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
                            if (input.is("[name='FirmCertitems']") && ($("#FirmCertitems").data("kendoMultiSelect").value().length == 0)) {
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
            if (validator === null || !$scope.showGrid) {
                validator = $("#addLawfirmListView").kendoValidator({
                    rules: {
                        ddlFirmCertitemsvalidation: function (input) {
                            if ($scope.DisplayDiversity && !$scope.isdiversityforEmployeeNotRequired) {
                                if (input.is("[name='FirmCertitems']")) {
                                }
                                if (input.is("[name='FirmCertitems']") && ($("#FirmCertitems").data("kendoMultiSelect").value().length == 0)) {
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
                if (validator.validate()) {
                    $scope.destinationLawfirmName = $scope.lawfirmDetailCompanySourceNew.data()[0].Lawfirm;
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
        panelBar.select(panelBar.element.children("li")[0]);
        var item = panelBar.select();

        if (item.hasClass("k-state-active")) {
            panelBar.collapse(item);
        }

        $scope.listViewLawFirm = this;

        //Initialize a scope variable for the current lawfirm company details source
        $scope.lawfirmDetailCompanyDataSource = this.dataSource;
        if (($scope.destinationLawfirm != "") && ($scope.destinationLawfirm != "0")) {
            $("#LawFirmName").val($scope.destinationLawfirmName).change();
        }

        if (this.element.find("#StatusA")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'A';
        else if (this.element.find("#StatusI")[0].checked)
            $scope.statusInitialValueOnLawFirmEdit = 'I';
        else
            $scope.statusInitialValueOnLawFirmEdit = false;

        //Set selected value in 'PayType' comboBox with the value from datasource
        $scope.payTypeCtrl = this.element.find("#pay").data("kendoComboBox");
        var payTypeVal = this.dataSource.at(0).PayType;
        $scope.payTypeCtrl.select(function (dataItem) {
            return dataItem.Paytype === payTypeVal;
        });

        $scope.payTypeCtrl.bind('select', $scope.PayTypeComboBoxOnSelect);
        $scope.payTypeCtrl.unbind('change');
        $scope.payTypeCtrl.bind('change', function (e) {
            if (typeof $scope.payTypeCtrl.selectedIndex === 'undefined' || $scope.payTypeCtrl.selectedIndex === -1 || $scope.payTypeCtrl.value() === "") {
                $scope.payTypeCtrl.selectedIndex = -1;
                $scope.payTypeCtrl.value("");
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
        $scope.StateValue = this.dataSource.at(0).StateCode;
        //$scope.StateValue = this.dataSource.at(0).StateId;
        $scope.SetState = true;
        $scope.stateCtrl.bind('dataBound', function () {
            if ($scope.showGrid || !$scope.SetState) {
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
            if ($scope.SetState) {
                $scope.SetState = false;
                if (this.dataSource.total() === 0) {
                    this.dataSource.insert(0, {
                        State: "No Valid States", StateId: "0"
                    });
                    this.select(0);
                }
                else {
                    this.select(function (dataItem) {
                        return dataItem.StateCd === $scope.StateValue;
                    });
                }
            }
        });

        $scope.stateCtrl.bind('select', $scope.StateComboBoxOnSelect);
        $scope.stateCtrl.unbind('change');
        $scope.stateCtrl.bind('change', function (e) {
            if (typeof $scope.stateCtrl.selectedIndex === 'undefined' || $scope.stateCtrl.selectedIndex === -1 || $scope.stateCtrl.value() === "") {
                $scope.stateCtrl.selectedIndex = -1;
                $scope.stateCtrl.value("");
            }
            $scope.EnableVerAddressBtn('LAWFIRM');
        });
        $scope.CountryComboBoxOnChange();

        //Set selected value in 'Culture' comboBox with the value from datasource
        $scope.cultureCtrl = this.element.find(".culture").find("select").data("kendoComboBox");
        var cultureVal = (this.dataSource.at(0).Culture === "") ? 'en-US' : this.dataSource.at(0).Culture;
        $scope.cultureCtrl.select(function (dataItem) {
            return dataItem.Culture === cultureVal;
        });

        $scope.cultureCtrl.bind('select', $scope.CultureComboBoxOnSelect);

        //Set selected value in 'MHRating' comboBox with the value from datasource
        $scope.mHRatingCtrl = this.element.find(".mHRating").find("select").data("kendoComboBox");
        var mHRatingVal = this.dataSource.at(0).MHRating;
        $scope.mHRatingCtrl.select(function (dataItem) {
            return dataItem.Code === mHRatingVal;
        });

        $scope.mHRatingCtrl.bind('select', $scope.mHRatingCtrlComboBoxOnSelect);
        $scope.mHRatingCtrl.unbind('change');
        $scope.mHRatingCtrl.bind('change', function (e) {
            if (typeof $scope.mHRatingCtrl.selectedIndex === 'undefined' || $scope.mHRatingCtrl.selectedIndex === -1 || $scope.mHRatingCtrl.value() === "") {
                $scope.mHRatingCtrl.selectedIndex = -1;
                $scope.mHRatingCtrl.value("");
            }
        });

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
        $("#FirmCertitems").kendoMultiSelect({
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

        $('#FirmCertitems').data('kendoMultiSelect').value($scope.LFCertSelectedValues);

        //Set selected value in 'lawfirmType' comboBox with the value from datasource
        $scope.lawfirmTypeCtrl = this.element.find(".lawfirmType").find("select").data("kendoComboBox");
        var lawfirmTypeIdVal = this.dataSource.at(0).LawfirmTypeId;
        var lawfirmTypeDescVal = this.dataSource.at(0).LawfirmTypeDesc;
        $scope.lawfirmTypeCtrl.select(function (dataItem) {
            return (dataItem.Id === lawfirmTypeIdVal) || (dataItem.Desc === lawfirmTypeDescVal);
        });

        $scope.lawfirmTypeCtrl.bind('select', $scope.lawfirmTypeCtrlComboBoxOnSelect);
        $scope.lawfirmTypeCtrl.unbind('change');
        $scope.lawfirmTypeCtrl.bind('change', function (e) {
            if (typeof $scope.lawfirmTypeCtrl.selectedIndex === 'undefined' || $scope.lawfirmTypeCtrl.selectedIndex === -1 || $scope.lawfirmTypeCtrl.value() === "") {
                $scope.lawfirmTypeCtrl.selectedIndex = -1;
                $scope.lawfirmTypeCtrl.value("");
            }
        });
        setTimeout(function () { $(window).trigger('resize'); });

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
                        }
                    }
                }).data("kendoValidator");
                if (validator.validate()) {
                    $scope.destinationOfficeName = $scope.officeDetailCompanySourceNew.data()[0].Office;
                    $scope.officeDetailCompanySourceNew.sync();
                }
            } else if (validator.validate()) {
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

        $("#OfficePhone").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("#OfficeToll").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });
        $("#OfficeFax").kendoMaskedTextBox({
            mask: "(000) 000-0000"
        });

        officePanelbar.select(officePanelbar.element.children("li")[0]);
        var item = officePanelbar.select();

        if (item.hasClass("k-state-active")) {
            officePanelbar.collapse(item);
        }

        $scope.listViewOffice = this;
        //Initialize a scope variable for the current lawfirm company details source
        $scope.OfficeDetailDataSource = this.dataSource;
        $scope.stateOfficeCtrl = this.element.find(".state").find("select").data("kendoComboBox");

        if (($scope.destinationLawfirm != "") && ($scope.destinationLawfirm != "0")) {
            $("#OfficeLawFirm").val($scope.destinationLawfirmName).change();
        }
        if (($scope.destinationOffice != "") && ($scope.destinationOffice != "0")) {
            $("#OfficeName").val($scope.destinationOfficeName).change();
        }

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

        $scope.primaryContactCtrl = this.element.find(".PrimaryContacts").find("select").data("kendoComboBox");
        $scope.billingContactCtrl = this.element.find(".BillingContacts").find("select").data("kendoComboBox");
        $scope.additionalContactCtrl = this.element.find(".AdditionalContacts").find("select").data("kendoComboBox");

        var sourceContacts = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    lssAPIFactory.lssAPIConnect('GET', getPrimaryBillingAPI,
                        {
                            iEnvId: profileData.EnvId,
                            sCompanyID: $scope.destinationLawfirm
                        })
                        .success(function (result) {
                            result.unshift({ "EmpID": "0", "EmpName": "" });
                            options.success(result);
                        })
                        .error(function (result) {
                            options.error(result);
                        });
                }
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

        setTimeout(function () { $(window).trigger('resize'); });

        if ($scope.melissaAddressCount == 0) {
            $scope.MelissaAutoComplete("LAWFIRM_OFFICE");
            $scope.melissaAddressCount = 1;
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
        $scope.lawfirmDetailCompanyDataSource.at(0).Culture = e.item.text();
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.PayTypeComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).PayType = e.item.text();
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.MHRatingCtrlComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).MHRating = e.item.text();
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.LawfirmTypeCtrlComboBoxOnSelect = function (e) {
        $scope.lawfirmDetailCompanyDataSource.at(0).LawfirmTypeId = e.item.val();
        $scope.lawfirmDetailCompanyDataSource.at(0).LawfirmTypeDesc = e.item.text();
        $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
    }

    $scope.CountryComboBoxOnChange = function (e) {
        if (typeof $scope.countryCtrl.selectedIndex === 'undefined' || $scope.countryCtrl.selectedIndex === -1 || $scope.countryCtrl.value() === "") {
            $scope.countryCtrl.selectedIndex = -1;
            $scope.countryCtrl.value("");
        }
        else {
            if ($scope.lawfirmDetailCompanyDataSource.at(0).CountryCode !== $scope.countryCtrl.value()) {
                $scope.lawfirmDetailCompanyDataSource.at(0).CountryCode = $scope.countryCtrl.value();
                $scope.lawfirmDetailCompanyDataSource.at(0).dirty = true;
            }
            $scope.EnableVerAddressBtn('LAWFIRM');
            var dataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: {
                        url: getStateDataAPI,
                        data: {
                            iEnvID: profileData.EnvId,
                            sCountryCode: $scope.countryCtrl.value()
                        }
                    }
                }
            });
            $scope.stateCtrl.setDataSource(dataSource);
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
            $scope.EnableVerAddressBtn('LAWFIRM_OFFICE');
            var dataSource = new kendo.data.DataSource({
                type: "json",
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
            case 'AddMatters':
                if ($scope.FirmOfficeMattersCount == 0) {
                    bootbox.alert({ message: 'Cannot copy Matters because Originating Law firm office does not have any Matters associated with it.', title: $scope.Labels.LegalSolutionsSuite });
                    $scope.checkboxModel.AddMatters = false;
                }
                break;
        }
    }

    $scope.originLawfirmDetailCompanySource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: {
                url: lawfirmCompanyDetailsAPI,
                dataType: "json",
                cache: false
            },
            parameterMap: function (data, type) {
                return {
                    iEnvId: profileData.EnvId,
                    sLawFirmID: $scope.originLawfirm
                };
            }
        },
        requestEnd: function (e) {
            $("#Addr1").val(e.response.Addr1).change();
            $("#Addr2").val(e.response.Addr2).change();
            $("#Addr3").val(e.response.Addr3).change();
            $("#City").val(e.response.City).change();
            $("#PostalCode").val(e.response.PostalCode).change();
            $scope.countryCtrl.value(e.response.CountryCode);
            $scope.StateValue = e.response.StateCode;
            $scope.lawfirmDetailCompanySourceNew.at(0).StateCode = e.response.StateCode;
            $scope.lawfirmDetailCompanySourceNew.at(0).StateId = e.response.StateId;
            $scope.SetState = true;
            $scope.CountryComboBoxOnChange();
            $scope.cultureCtrl.value(e.response.Culture);
            $scope.lawfirmDetailCompanySourceNew.at(0).Culture = e.response.Culture;
            $scope.payTypeCtrl.value(e.response.PayType);
            $scope.lawfirmDetailCompanySourceNew.at(0).PayType = e.response.PayType;
            $scope.lawfirmTypeCtrl.value(e.response.LawfirmTypeDesc);
            $scope.lawfirmDetailCompanySourceNew.at(0).LawfirmTypeDesc = e.response.LawfirmTypeDesc;
            $scope.mHRatingCtrl.value(e.response.MHRating);
            $scope.lawfirmDetailCompanySourceNew.at(0).MHRating = e.response.MHRating;

            $scope.lawfirmDetailCompanySourceNew.at(0).LawFirmCertData = e.response.LawFirmCertData;
            $scope.LFCertSelectedValues = [];
            angular.forEach(e.response.LawFirmCertData, function (value, key) {
                $scope.LFCertSelectedValues.push(value.LawFirmCertificationID);
            });

            $('#FirmCertitems').data('kendoMultiSelect').value($scope.LFCertSelectedValues);

            $("#WebSite").val(e.response.WebSite).change();
            $("#ServiceArea").val(e.response.ServiceArea).change();
            if (e.response.Status == 'A') {
                $("#StatusA")[0].checked = true;
                $("#StatusA").change();
            } else if (e.response.Status == 'I') {
                $("#StatusI")[0].checked = true;
                $("#StatusI").change();
            }
            $("#NationalCounsel")[0].checked = e.response.NationalCounsel;
            $("#ByPassAnalysis")[0].checked = e.response.ByPassAnalysis;
            $("#EBillOnly")[0].checked = e.response.EBillOnly;
            $("#SubmitEBill")[0].checked = e.response.SubmitEBill;
            $("#SubmitEBill").change();
            $("#EBillOnly").change();
            $("#NationalCounsel").change();
            $("#ByPassAnalysis").change();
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
                    LawFirmCertData: {}
                }
            }
        }
    });

    $scope.originOfficeDetailSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: {
                url: lawfirmOfficeDetailsAPI,
                dataType: "json",
                cache: false
            },
            parameterMap: function (data, type) {
                return {
                    sCompanyTypeCode: "L",
                    sOffice: $scope.originOffice
                };
            }
        },
        requestEnd: function (e) {
            $("#officeAddr1").val(e.response.Addr1).change();
            $("#officeAddr2").val(e.response.Addr2).change();
            $("#officeAddr3").val(e.response.Addr3).change();
            $("#officeCity").val(e.response.City).change();
            $("#officePostalCode").val(e.response.PostalCode).change();
            $("#email").val(e.response.Email).change();
            $("#OfficePhone").val(e.response.Phone).change();
            $("#OfficeToll").val(e.response.Tollfree).change();
            $("#OfficeFax").val(e.response.Fax).change();
            $("#OfficeCode").val(e.response.OfficeCode).change();
            $("#FirmtaxId").val(e.response.FirmtaxId).change();
            $scope.countryOfficeCtrl.value(e.response.CountryCode);
            $scope.officeStateValue = e.response.StateCode;
            $scope.officeDetailCompanySourceNew.at(0).StateCode = e.response.StateCode;
            $scope.officeSetState = true;
            $scope.CountryOfficeComboBoxOnChange();
            if (e.response.Status == 'A') {
                $("#StatusOfficeA")[0].checked = true;
                $("#StatusOfficeA").change();
            } else if (e.response.Status == 'I') {
                $("#StatusOfficeI")[0].checked = true;
                $("#StatusOfficeI").change();
            }
            $scope.primaryContactCtrl.value(e.response.PrimaryContact);
            $scope.billingContactCtrl.value(e.response.BillingContact);
            $scope.additionalContactCtrl.value(e.response.AdditionalContact);
            $scope.officeDetailCompanySourceNew.at(0).BillingContactId = e.response.BillingContactId;
            $scope.officeDetailCompanySourceNew.at(0).BillingContact = e.response.BillingContact;
            $scope.officeDetailCompanySourceNew.at(0).PrimaryContactId = e.response.PrimaryContactId
            $scope.officeDetailCompanySourceNew.at(0).PrimaryContact = e.response.PrimaryContact;
            $scope.officeDetailCompanySourceNew.at(0).AdditionalContactId = e.response.AdditionalContactId;
            $scope.officeDetailCompanySourceNew.at(0).AdditionalContact = e.response.AdditionalContact;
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
                    TransitRoutingNo: { type: "string" }
                }
            }
        }
    });

}]);
