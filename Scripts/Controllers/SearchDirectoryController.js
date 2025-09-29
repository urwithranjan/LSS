lssMvcApp.controllerProvider.register("SearchDirCtrl", ['$scope', '$rootScope', 'commonLssService', '$timeout', function ($scope, $rootScope, commonLssService, $timeout) {
    updateTokens();

    commonLssService.setTitle("Search Directory");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmSearchDir) != 'undefined') {
            confirmLeavePage(event, $scope.frmSearchDir.$dirty, commonLssService.getTarget())
            localStorageService.add("cDirty", 'false');
        }
    });
    var language = navigator.language || navigator.browserLanguage;

    //$scope.Labels = GetScreenLocalizationLabels("DirectorySearch");
    //$scope.LabelsCommon = GetScreenLocalizationLabels("CommonScreenResources");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = commonLssService.getCurrentLabels();
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("SearchDirectory");

    $scope.Labels.DynamicHeader = $scope.Labels.HeadingInViewMode;
    $scope.expandedRow = null;
    $scope.addMode = false;
    $scope.addCompany = false;
    var addModeopen = false;
    $scope.catTypeCd = "D";
    var amountColumnIndex = 6;
    var editColumnIndex = 7;
    var assignColumnIndex = 8;
    var LastName = "";
    var selectedEmpId = 0;
    var SearchPeopleID = localStorageService.get("SearchPeopleID");
    if (SearchPeopleID != null) {
        $scope.searchFormId = SearchPeopleID;
        LastName = SearchPeopleID;
    }

    var letterType = localStorageService.get("letterType");
    var notesType = localStorageService.get("NotesType");
    $scope.listViewTemplateDirectory = $("#templateListview").html();
    $scope.listViewTemplateDirectoryEdit = $("#editTemplateListview").html();
    $scope.CollapseCurrentRow = function () {
        $('#employeesGrid').data("kendoGrid").dataSource.read();
    }
    $scope.HideMaxAmountColumn = true;

    var addressDialog = $("#addressDialog");
    addressDialog.hide();
    //manika
    //Start -- Melissa address auto complete added by Manika on 5 Feb 2019


    $scope.MelissaAutoComplete = function () {

        var _AddressVerificationConfig;
        _AddressVerificationConfig = commonLssService.getAddressVerificationConfig();
        if (_AddressVerificationConfig === undefined || _AddressVerificationConfig === null || _AddressVerificationConfig.length === 0) {
            return;
        }
        var controlObj = {};
        var pageName = "";

        controlObj.Address1 = $("#Address1");
        controlObj.Address2 = $("#Address2");
        controlObj.Address3 = $("#Address3");
        controlObj.City = $("#City");
        controlObj.State = $('#state').data('kendoComboBox');
        controlObj.PostalCode = $("#PostalCode");
        controlObj.Country = $('#country').data('kendoComboBox');
        controlObj.pageName = 'Directory';
        controlObj.addressDialog = $("#addressDialog");
        controlObj.Address1Class = ".input-Address1";
        controlObj.AddressVerifiedByMelissa = $("#hdnAddressVerifiedByMelissa");
        controlObj.MelissaOriginalAddress = $("#hdnMelissaOriginalAddress");
        controlObj.pageId = $("#DIR");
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
    if (localStorageService.get("commondata") == undefined) {

        //Common data for all screens
        var _data = $.ajax({
            url: commonAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId
            },
            async: false,
        }).responseText;
        localStorageService.add("commondata", _data);
    }

    //manika
    $scope.EnableVerAddressBtn = function () {

        if (localStorageService.get('isVerifiedAddress') != undefined && localStorageService.get('isVerifiedAddress') != null && localStorageService.get('isVerifiedAddress') != "" && localStorageService.get('isVerifiedAddress') == 'true') {
            $(".btnVerifyAddress").removeClass("btn-disable");
            localStorageService.add('isVerifiedAddress', 'false');
        }
    };

    $scope.RMXFirmInd = false;
    //$.ajax({
    //    url: IsThirdPartyAddDisabledAPI,
    //    data: {
    //        iEnvId: localStorageService.get("userProfileData").EnvId,
    //    },
    //    dataType: "json",
    //    async: false,
    //    success: function (result) {
    //        $scope.RMXFirmInd = result;
    //        if ($scope.RMXFirmInd && $scope.directoryCategoryCode == '3RD') {
    //            $("#addDirBtn").css('opacity', '.5');
    //        }
    //    },
    //    error: function (result) {
    //    }
    //});
    $scope.RMXFirmInd = commonLssService.IsThirdPartyAddDisabled();
    if ($scope.RMXFirmInd && $scope.directoryCategoryCode == '3RD') {
        $("#addDirBtn").css('opacity', '.5');
    }
    else
        $('#addDirBtn').hide();

    //LSS – 7017 Starts
    var tpdirid = 0;
    function IsRMXThirdPartyVendor(vendorID) {
        var RMXTpVendorInd = false;
        $.ajax({
            url: IsThirdPartyEditDisabledAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                dirId: vendorID
            },
            dataType: "json",
            async: false,
            success: function (result) {
                RMXTpVendorInd = result;
            },
            error: function (result) {
                RMXTpVendorInd = false;
            }
        });
        return RMXTpVendorInd;

    }
    //LSS – 7017 Ends

    $scope.sourceCountry = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Country
    });

    if (localStorageService.get("sourceCatCodes") == null) {
        $.ajax({
            url: commonCategoryCodesAPI,
            data: { envID: localStorageService.get("userProfileData").EnvId },
            dataType: "json",
            success: function (result) {
                localStorageService.add("sourceCatCodes", result);
                $scope.sourceCatCodes = new kendo.data.DataSource({
                    data: result
                });
                $scope.sourceCatCodes.read();
            }
        });
    }
    else {
        $scope.sourceCatCodes = new kendo.data.DataSource({
            data: localStorageService.get("sourceCatCodes")
        });
        $scope.sourceCatCodes.read();
    }

    $scope.Open = function (fromMatterScreen, hasCategoryCode, companyName, selectedEmployeeId, invoiceId, letterType, iMatterId) {
        $('#sdPanelbar').hide();
        if (!hasCategoryCode) { $scope.clearCategoryCode = "CM"; }
        $scope.Labels = commonLssService.getCurrentLabels();
        $scope.LabelsCommon = commonLssService.getCurrentLabels();
        if (typeof (companyName) === 'undefined') companyName = "";
        if (typeof (selectedEmployeeId) != 'undefined') {
            selectedEmpId = selectedEmployeeId;
        }

        if (localStorageService.get("NotesType") == "MIP") {
            notesType = "MIP";
        }
        if (typeof (iMatterId) === 'undefined') iMatterId = 0;
        if (typeof (invoiceId) === 'undefined') invoiceId = 0;
        if (typeof (letterType) === 'undefined') letterType = 0;

        $scope.HideMaxAmountColumn = (invoiceId == 0);

        //if ($scope.listViewDirectory) {
        //    console.log("Reloads");
        //}
        $scope.EmployeeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Directory Grid Export', 'employeesGrid'));

        function loadGrid() {

            $timeout(function () {
                $scope.sourceEmployeesGrid = new kendo.data.DataSource({
                    transport: {
                        read: function (options) {
                            var params = commonLssService.getPopupParameters();
                            if (params != undefined && params.IsDuirectoryOpenedFromPracticeArea != undefined)
                                var IsDuirectoryOpenedFromPracticeArea = params.IsDuirectoryOpenedFromPracticeArea;
                            $scope.gridFilterData = "";
                            if (options.data.page !== undefined) {
                                $scope.pageNumber = options.data.page;
                                $scope.pageSize = parseInt(options.data.pageSize);
                            }
                            else {
                                $scope.pageNumber = 1;
                                $scope.pageSize = 1;
                            }
                            let sortingOrderArr = [];
                            if (typeof options.data.sort !== 'undefined' && options.data.sort.length != 0) {
                                sortingOrderArr = [{ Sequence: 1, SortOrder: options.data.sort[0].dir, InvoiceKey: $scope.GetGridFieldName(options.data.sort[0].field) }];
                            }
                            if ((notesType === "Budget" || notesType === "Staffing") && ($scope.directoryCategoryCode === "D00")) {
                                letterType = 6;
                            }
                            if (notesType == "Notes") {
                                letterType = 9;
                            }
                            if (params.IsAuditorAssign) {
                                LastName = 'DivisionUsersForAuditor';
                            }

                            let gridData = {
                                CategoryCode: $scope.clearCategoryCode == "CM" ? "" : $scope.directoryCategoryCode,
                                LastName: LastName,
                                CompanyName: companyName,
                                CompanyTypeCode: IsDuirectoryOpenedFromPracticeArea ? 'L' : localStorageService.get("userProfileData").CompanyTypeCode,
                                CompanyId: IsDuirectoryOpenedFromPracticeArea ? params.PracticeFirmID : localStorageService.get("userProfileData").CompanyId,
                                EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                                PageNumber: $scope.pageNumber,
                                TotalRecordToFetch: $scope.pageSize,
                                SortOrder: sortingOrderArr,
                                FilterData: $scope.GetGridFilterData($("#employeesGrid").data('kendoGrid').dataSource.filter()),
                                InvoiceId: invoiceId,
                                LetterType: letterType,
                                FirmId: $scope.MatterStatusInfo == undefined ? "0" : $scope.MatterStatusInfo.FirmId,
                                MatterId: iMatterId
                            };
                            $.ajax({
                                url: commonEmployeesAPI,
                                dataType: "json",
                                type: 'GET',
                                contentType: "application/json",
                                data: gridData,
                                cache: false,
                                success: function (result) {
                                    var firstItem = null;
                                    var firstItemIndex = null;
                                    if (typeof result !== 'undefined' && result != null) {
                                        $.each(result.EmployeeList, function (i, item) {
                                            if (item.EmployeeId == selectedEmpId) {
                                                item.assigned = true;
                                                firstItem = item;
                                                firstItemIndex = i;
                                            } else {
                                                item.assigned = false;
                                            }
                                        });
                                        if (firstItem != null && firstItemIndex != null) {

                                            if (localStorageService.get("userProfileData").CompanyTypeCode === "L"
                                                && ($scope.directoryCategoryCode === "D04" || $scope.directoryCategoryCode === "D05" || $scope.directoryCategoryCode === "D06" || $scope.directoryCategoryCode === "INS"))
                                                result.EmployeeList.splice(0, result.EmployeeList.length);
                                            else
                                                result.EmployeeList.splice(firstItemIndex, 1);
                                            result.EmployeeList.unshift(firstItem);
                                            firstItem = null;
                                            firstItemIndex = null;
                                        }
                                    }
                                    options.success(result);
                                },
                                error: function (result) {
                                }
                            });
                            //kendo.ui.progress($("#PendingPaymentsGrid"), false);
                        }

                    },
                    pageSize: $scope.EmployeeGridOptions.pageable.pageSize,
                    serverPaging: ($scope.directoryCategoryCode == null || $scope.directoryCategoryCode == "") ? true : false,
                    serverSorting: ($scope.directoryCategoryCode == null || $scope.directoryCategoryCode == "") ? true : false,
                    serverFiltering: ($scope.directoryCategoryCode == null || $scope.directoryCategoryCode == "") ? true : false,
                    requestEnd: function (e) {
                        ($scope.directoryCategoryCode == null || $scope.directoryCategoryCode == "")
                        {
                            $('#employeesGrid').css('display', '')
                        }
                        localStorageService.remove("SearchPeopleID");
                        if (e.response != undefined) {
                            $scope.catTypeCd = e.response.CatTypeCd;
                            //JIRA 4318
                            if (($scope.catTypeCd == "A") || ($scope.catTypeCd == "AD") || $scope.AddbtnHideForClaimRep == true) {
                                $('#addDirBtn').hide();
                            } else {
                                $('#addDirBtn').show();
                            }
                        }
                    },
                    schema: {
                        data: "EmployeeList",
                        model: {
                            id: "EmployeeId",
                            fields: {
                                EmployeeId: { type: "number" },
                                EmployeeName: { type: "string" },
                                EmailId: { type: "string" },
                                CompanyName: { type: "string" },
                                Communications: { type: "string" },
                                CategoryDescription: { type: "string" },
                                CategoryCode: { type: "string" },
                                Address: { type: "string", editable: false },
                                UserGroupCd: { type: "string" },
                            }
                        },
                        total: "TotalRows",
                    }
                });

                //$scope.sourceEmployeesGrid.read();
                $scope.Labels = commonLssService.getCurrentLabels();
                $scope.EmployeeGridOptions.dataSource = $scope.sourceEmployeesGrid;
                $scope.EmployeeGridOptions.autoBind = true;
                $scope.EmployeeGridOptions.columns = [
                    { hidden: true, field: "EmployeeId", menu: false },
                    { hidden: true, field: "CategoryCode", menu: false },
                    {
                        field: "EmployeeName", title: $scope.Labels.EmployeeNamelbl, width: 100,
                        filterable: {
                            operators: {
                                string: {
                                    contains: "Contains",
                                    doesnotcontain: "Does not contain",
                                    eq: "Is equal to",
                                    neq: "Is not equal to",
                                    startswith: "Starts with",
                                    endswith: "Ends with",
                                    isnull: "Is null",
                                    isnotnull: "Is not null",
                                    isempty: "Is empty",
                                    isnotempty: "Is not empty"
                                }
                            }
                        }
                    },
                    {
                        field: "CompanyName", title: $scope.Labels.Company, width: 100,
                        filterable: {
                            operators: {
                                string: {
                                    contains: "Contains",
                                    doesnotcontain: "Does not contain",
                                    eq: "Is equal to",
                                    neq: "Is not equal to",
                                    startswith: "Starts with",
                                    endswith: "Ends with",
                                    isnull: "Is null",
                                    isnotnull: "Is not null",
                                    isempty: "Is empty",
                                    isnotempty: "Is not empty"
                                }
                            }
                        }
                    },
                    {
                        field: "EmployeeCd", title: "Employee Code", width: 100,
                        filterable: {
                            operators: {
                                string: {
                                    contains: "Contains",
                                    doesnotcontain: "Does not contain",
                                    eq: "Is equal to",
                                    neq: "Is not equal to",
                                    startswith: "Starts with",
                                    endswith: "Ends with",
                                    isnull: "Is null",
                                    isnotnull: "Is not null",
                                    isempty: "Is empty",
                                    isnotempty: "Is not empty"
                                }
                            }
                        }
                    },
                    { field: "UserGroupCd", title: "User Group", width: 100, sortable: false, filterable: false },
                    { field: "CategoryDescription", title: $scope.Labels.CategoryDescriptionlbl, filterable: !hasCategoryCode, width: 200 },
                    { field: "EmailId", title: "Email ID", width: 100, sortable: false, filterable: false },
                    { field: "ApproverMaxValue", title: "Max Amount", width: 100, sortable: false, filterable: false },

                    {
                        template: '<button type="button" class="k-button k-button-icontext" ng-click="GridButtonClick($event)"> #if (CategoryCode==\'D00\' || CategoryCode==\'D06\' || CategoryCode==\'D04\' || CategoryCode==\'D05\' || CategoryCode==\'D15\' || CategoryCode==\'D07\' || CategoryCode==\'LFA\' || CategoryCode==\'\') {#<i title="View" class="mdi mdi-file-find mdicolor2"></i>#} else {#<i title="Edit" class="fa fa-pencil mdicolor2"></i>#}# </button>',
                        width: 163//   width: 83
                    },
                    {
                        command: [
                            {
                                name: "Assign",
                                text: "",
                                iconClass: "mdi mdicolor2 mdi-account mdi-18x",
                                click: function (e) {
                                    e.preventDefault();
                                    console.log("Assign()");

                                    // e.target is the DOM element representing the button
                                    var tr = $(e.target).closest("tr"); // get the current table row (tr)
                                    // get the data bound to the current table row
                                    var data = this.dataItem(tr);
                                    $scope.$emit('employee-assigned', {
                                        employeeId: data.EmployeeId,
                                        employeeName: data.EmployeeName,
                                        companyName: data.CompanyName,
                                        emailId: data.EmailId,
                                        assignedRowData: data
                                    });
                                },
                                visible: function (dataItem) {
                                    return dataItem.assigned == false;
                                }
                            },
                            {
                                name: "Unassign",
                                text: "",
                                iconClass: "mdi mdicolor2 mdi-account-minus mdi-18x",
                                click: function (e) {
                                    e.preventDefault();
                                    console.log("Unassign()");

                                    // e.target is the DOM element representing the button
                                    var tr = $(e.target).closest("tr"); // get the current table row (tr)
                                    // get the data bound to the current table row
                                    var data = this.dataItem(tr);
                                    $scope.$emit('employee-unassigned', {
                                        employeeId: data.EmployeeId,
                                        employeeName: data.EmployeeName,
                                        companyName: data.CompanyName,
                                        emailId: data.EmailId,
                                        unAssignedRowData: data
                                    });
                                },
                                visible: function (dataItem) {
                                    return dataItem.assigned == true;
                                }
                            }
                        ],
                        width: 100
                    }
                ];

                $scope.EmployeeGridOptions.filter = function (e) {
                    if (e.filter) {
                        e.filter.filters[0].value = e.filter.filters[0].value.trim();
                    }
                }

                $scope.EmployeeGridOptions.detailExpand = function (e) {
                    if ($scope.expandedRow != null) {
                        if ($scope.expandedRow[0] != e.masterRow[0]) {
                            $scope.empGrid.collapseRow($scope.expandedRow);
                        } else if ($scope.EditOnExpand) {
                            $scope.listViewDirectory.edit($scope.listViewDirectory.element.children().first());
                        }
                    }
                    $scope.expandedRow = e.masterRow;
                }

                $scope.EmployeeGridOptions.detailCollapse = function (e) {
                    if (typeof $scope.listViewDirectory !== 'undefined' && typeof $scope.listViewDirectory.dataSource !== 'undefined' && typeof $scope.listViewDirectory.dataSource.at(0) !== 'undefined') {
                        var isDirty = $scope.listViewDirectory.dataSource.at(0).dirty;
                    }

                    if (isDirty && !$scope.ignoreDirty) {
                        if (angular.isDefined($scope.IsMessageShown) && !$scope.IsMessageShown) {
                            $scope.IsMessageShown = true;
                            if (angular.isDefined($scope.NotSavedMsg)) {
                                bootbox.dialog({
                                    message: $scope.Labels.NotSavedMsg,
                                    title: $scope.LabelsCommon.LSS,
                                    buttons: {
                                        Yes: {
                                            label: $scope.LabelsCommon.Yes,
                                            callback: function () {
                                                $scope.ignoreDirty = true;
                                                $scope.IsMessageShown = false;
                                                $scope.empGrid.collapseRow($scope.expandedRow);
                                                $scope.listViewDirectory.cancel();
                                            }
                                        },
                                        No: {
                                            label: $scope.LabelsCommon.No,
                                            callback: function () {
                                                $scope.ignoreDirty = false;
                                                $scope.IsMessageShown = false;
                                                $scope.empGrid.expandRow($scope.expandedRow);
                                            }
                                        }
                                    }
                                });
                            }
                        }
                    }
                    else {
                        $scope.IsMessageShown = false;
                        $scope.listViewDirectory.cancel();
                        if ($scope.directoryWindow) {
                            header = $scope.directoryWindow.element.find('li.k-state-active.directoryHeader')[0];
                            if (header) {
                                header.childNodes[0].data = $scope.Labels.HeadingInViewMode;
                            }
                        } else {
                            $scope.Labels.DynamicHeader = $scope.Labels.HeadingInViewMode;
                        }
                        $scope.ignoreDirty = false;
                    }
                }

                $scope.EmployeeGridOptions.dataBound = function (e) {

                    commonLssService.CheckGrid('LSS Directory Grid Export', 'employeesGrid');
                    $('.k-i-expand').removeAttr("href");
                    $('.k-i-collapse').removeAttr("href");
                    if (fromMatterScreen) {
                        this.hideColumn(editColumnIndex);

                        if (localStorageService.get("userProfileData").CompanyTypeCode === 'L' && ($scope.directoryCategoryCode === "D04" ||
                            $scope.directoryCategoryCode === "D05" || $scope.directoryCategoryCode === "D06" || $scope.directoryCategoryCode === "INS"))
                            this.hideColumn(assignColumnIndex);
                        //$("#employeesGrid div.k-grid-header").addClass("removeRightPadding");
                    }
                    if (!fromMatterScreen) {
                        this.hideColumn(assignColumnIndex);
                    }

                    if ($scope.HideMaxAmountColumn) {
                        this.hideColumn(amountColumnIndex);
                    }
                }

                $scope.EmployeeGridOptions.detailInit = function (e) {
                    $scope.templateListviewRead = false;
                    //LSS – 7017 Starts
                    tpdirid = 0;
                    tpdirid = e.data.EmployeeId;
                    //LSS – 7017 Ends
                    $scope.directoryDetailSource = new kendo.data.DataSource({
                        transport: {
                            read: {
                                url: commonDirectoryAdminAPI,
                                data: {
                                    envId: localStorageService.get("userProfileData").EnvId,
                                    categoryCode: e.data.CategoryCode,
                                    catTypeCd: $scope.catTypeCd,
                                    empId: e.data.EmployeeId
                                }
                            },
                            update: {
                                url: commonUpdateDirectoryAPI,
                                data: {
                                    iEnvId: localStorageService.get("userProfileData").EnvId,
                                    empId: localStorageService.get("userProfileData").EmployeeId,
                                    strDirectoryInfo: "{}"
                                }
                            },
                            parameterMap: function (options, operation) {
                                if (operation === "read") {
                                    if (fromMatterScreen) {
                                        if (!$scope.directoryCategoryCode) {
                                            $scope.directoryCategoryCode = options.categoryCode;
                                        }
                                    }
                                    else {
                                        $scope.directoryCategoryCode = options.categoryCode;
                                    }
                                    return options;
                                }
                                else if (operation === "update") {
                                    options.models[0].DirID = e.data.EmployeeId;

                                    //Added by Manika
                                    var AddressVerifiedByMelissa = 'N';
                                    if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                                        options.models[0].AddressVerifiedByMelissa = 'Y';
                                    }
                                    else {
                                        options.models[0].AddressVerifiedByMelissa = 'N';
                                    }
                                    //options.models[0].Address1 = $("#Address1").val();
                                    //options.models[0].Address2 = $("#Address2").val();
                                    //options.models[0].Address3 = $("#Address3").val();
                                    return {
                                        iEnvId: localStorageService.get("userProfileData").EnvId,
                                        empId: localStorageService.get("userProfileData").EmployeeId,
                                        strDirectoryInfo: JSON.stringify(options.models[0])
                                    }
                                }
                            }
                        },
                        requestEnd: function (e) {
                            if (e.type === "read") {
                                if (e.response.CategoryCd == null) {
                                    e.response.CategoryCd = $scope.directoryCategoryCode;
                                    e.response.SubCategoryCd = "";
                                }
                            }
                            else {
                                if (e.type === "update") {
                                    if (e.response != undefined && e.response != "") {
                                        //bootbox.dialog({
                                        //    message: e.response,
                                        //    title: "ERROR in transferring info."
                                        //});
                                        showLssNotification('Info', "ERROR in transferring info." + e.response, 'error');

                                    }
                                }
                                $scope.empGrid.dataSource.read();
                                $scope.empGrid.refresh();

                                $scope.Labels.DynamicHeader = $scope.Labels.HeadingInViewMode;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }
                            }
                        },
                        batch: true,
                        schema: {
                            model: {
                                id: "CategoryCd",
                                fields: {
                                    FirstName: { type: "string" },
                                    LastName: { type: "string" }
                                }
                            }
                        }
                    });

                    $scope.listViewDirectory = e.detailRow.find(".directory-details").data("kendoListView");

                    $scope.listViewDirectory.setDataSource($scope.directoryDetailSource);
                    $scope.listViewDirectory.unbind("cancel");
                    $scope.listViewDirectory.bind("cancel", $scope.lawFirmListViewClosing);

                    $scope.listViewDirectory.unbind("dataBound");
                    $scope.listViewDirectory.bind("dataBound", function (e) {
                        if ($scope.EditOnExpand) {
                            $scope.listViewDirectory.edit($scope.listViewDirectory.element.children().first());
                            $scope.EditOnExpand = false;
                        }
                        if ((e.sender.dataSource.at(0).CatTypeCd == "A") || ($scope.directoryCategoryCode == 'INS') || ($scope.directoryCategoryCode == 'LFA') || ($scope.directoryCategoryCode == '')) {
                            e.sender.element.find(".edit-buttons")[0].setAttribute('style', 'display:none;');
                        }
                        //LSS – 7017 Starts                      
                        if (IsRMXThirdPartyVendor(tpdirid) && ($scope.directoryCategoryCode == '3RD')) {
                            e.sender.element.find(".edit-buttons")[0].setAttribute('style', 'display:none;');
                        }//LSS – 7017 Ends
                    });
                    if ($scope.listViewDirectory._events.edit == undefined) {
                        $scope.listViewDirectory.unbind("edit");
                        $scope.listViewDirectory.bind("edit", $scope.editListView);
                    }
                }

                $scope.empGrid = $('#employeesGrid').data("kendoGrid");
                if ($scope.empGrid != undefined) {
                    $scope.empGrid.setOptions($scope.EmployeeGridOptions);
                }

            }, 2000);
        };

        loadGrid();
    };

    $scope.OpenEmail = function (invoiceId) {
        $('#sdPanelbar').show();
        $('#addDirBtn').hide();
        $("#employeesGrid").hide();
        $('#rdDivEmp').prop('checked', true);
        $('#assignBtn').prop('disabled', true);
        localStorageService.add("DirectorySearchInvoiceid", invoiceId);

        $.ajax({
            url: commonDirectorySearchComboDataAPI,
            data: { envID: localStorageService.get("userProfileData").EnvId, invoiceId: invoiceId },
            dataType: "json",
            async: false,
            success: function (result) {
                if (result.DivisionsInfo.length > 0) {
                    result.DivisionsInfo.unshift({ EmailTextField: "Select One", EmailValueField: "" });
                }
                if (result.LawFirmInfo.length > 0) {
                    result.LawFirmInfo.unshift({ EmailTextField: "Select One", EmailValueField: "" });
                }
                if (result.DefaultEmailAddress.length > 0) {
                    result.DefaultEmailAddress.unshift({ EmailTextField: "Select One", EmailValueField: "" });
                }
                $scope.sourceDivisionInfo = new kendo.data.DataSource({
                    data: result.DivisionsInfo
                });
                $scope.sourceLawFirmInfo = new kendo.data.DataSource({
                    data: result.LawFirmInfo
                });
                $scope.sourceDefaultAddress = new kendo.data.DataSource({
                    data: result.DefaultEmailAddress
                });
            }
        });

        $scope.divisionInfoCtrl = $("#divisionInfo").kendoComboBox({
            dataSource: $scope.sourceDivisionInfo,
            dataTextField: "EmailTextField",
            dataValueField: "EmailValueField",
            change: function () { $scope.assignBtnCheck(); },
            dataBound: function () { this.select(0); }
        }).data("kendoComboBox");
        $scope.lawfirmInfoCtrl = $("#lawfirmInfo").kendoComboBox({
            dataSource: $scope.sourceLawFirmInfo,
            dataTextField: "EmailTextField",
            dataValueField: "EmailValueField",
            change: function () { $scope.assignBtnCheck(); },
            dataBound: function () { this.select(0); }
        }).data("kendoComboBox");
        $scope.defaultAddressCtrl = $("#defaultAddress").kendoComboBox({
            dataSource: $scope.sourceDefaultAddress,
            dataTextField: "EmailTextField",
            dataValueField: "EmailValueField",
            change: function () { $scope.assignBtnCheck(); },
            dataBound: function () { this.select(0); }
        }).data("kendoComboBox");
        $scope.sourceDivisionInfo.read();
        $scope.sourceLawFirmInfo.read();
        $scope.sourceDefaultAddress.read();
    };

    $scope.loadGridBtnClick = function () {
        $("#employeesGrid").show();
        $scope.EmployeeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Directory Grid Export', 'employeesGrid'));

        if ($('#rdDivEmp')[0].checked === true) {
            $scope.filterType = 'D';
        }
        else {
            $scope.filterType = 'L';
        }

        $scope.sourceEmployeesGrid = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: commonEmployeesEmailsAPI,
                        dataType: "json",
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            companyType: $scope.filterType,
                            firstName: $('#txtFirstName').val(),
                            lastName: $('#txtLastName').val(),
                            invoiceId: localStorageService.get("DirectorySearchInvoiceid")
                        },
                        type: 'GET',
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                        }
                    });
                }
            },
            pageSize: $scope.EmployeeGridOptions.pageable.pageSize,
            serverPaging: false,
            serverSorting: false,
            serverFiltering: false,
            requestEnd: function (e) {
                $('#addDirBtn').hide();
            },
            schema: {
                data: "EmployeeList",
                model: {
                    id: "EmployeeId",
                    fields: {
                        EmployeeId: { type: "number" },
                        EmployeeName: { type: "string" },
                        EmailId: { type: "string" },
                        CompanyName: { type: "string" },
                        Communications: { type: "string" },
                        CategoryDescription: { type: "string" },
                        CategoryCode: { type: "string" },
                        Address: { type: "string", editable: false }
                    }
                },
                total: "TotalRows",
            }
        });

        var hasCategoryCode = false;
        $scope.Labels = commonLssService.getCurrentLabels();
        $scope.EmployeeGridOptions.dataSource = $scope.sourceEmployeesGrid;
        $scope.EmployeeGridOptions.autoBind = false;
        $scope.EmployeeGridOptions.columns = [
            { hidden: true, field: "EmployeeId", menu: false },
            { hidden: true, field: "CategoryCode", menu: false },
            { field: "EmployeeName", title: $scope.Labels.EmployeeNamelbl, width: 200 },
            { field: "CompanyName", title: $scope.Labels.Company, width: 200 },
            { field: "EmailId", title: "Email ID", width: 200 },
            {
                template: '<input type="checkbox" ng-click="checkboxClicked($event);" />',
                width: 263
            }
        ];

        $scope.EmployeeGridOptions.dataBound = function (e) {
            commonLssService.CheckGrid('LSS Directory Grid Export', 'employeesGrid');
            var items = e.sender.items();
            items.each(function () {
                var row = $(this);
                var dataItem = e.sender.dataItem(row);
                if (!dataItem.hasChildren) {
                    row.find(".k-hierarchy-cell").html("");
                }

            });
        };

        $scope.empGrid = $('#employeesGrid').data("kendoGrid");
        if ($scope.empGrid != undefined) {
            $scope.empGrid.setOptions($scope.EmployeeGridOptions);
        }

        $scope.sourceEmployeesGrid.read();
    };

    $scope.checkboxClicked = function (e) {
        var uid = $(e.target).closest("[data-uid]").data("uid"),
            dataSource = $("#employeesGrid").data("kendoGrid").dataSource,
            item = dataSource.getByUid(uid);
        item.dirty = e.target.checked;
        $scope.assignBtnCheck();
    };

    $scope.GetAssigned = function () {
        let dataItems = $('#employeesGrid').data("kendoGrid").items();
        let assigned = [];
        $.each(dataItems, function (index, value) {
            let grid = $("#employeesGrid").data("kendoGrid");
            let dataItem = grid.dataItem(value);
            if (dataItem.dirty) {
                assigned.push(dataItem.EmailId);
            }
        });
        return assigned;
    }

    $scope.assignBtnCheck = function () {
        let assigned = $scope.GetAssigned();
        if (typeof assigned !== 'undefined' && assigned.length > 0) {
            $('#assignBtn').prop('disabled', false);
        }
        else if ($("#divisionInfo").data("kendoComboBox").value().length > 0 || $("#lawfirmInfo").data("kendoComboBox").value().length > 0 || $("#defaultAddress").data("kendoComboBox").value().length > 0) {
            $('#assignBtn').prop('disabled', false);
        }
        else {
            $('#assignBtn').prop('disabled', true);
        }
    }

    $scope.assignBtnClick = function () {
        let assigned = $scope.GetAssigned();

        if ($("#divisionInfo").data("kendoComboBox").value().length > 0) {
            assigned.push($("#divisionInfo").data("kendoComboBox").value());
        }
        if ($("#lawfirmInfo").data("kendoComboBox").value().length > 0) {
            assigned.push($("#lawfirmInfo").data("kendoComboBox").value());
        }
        if ($("#defaultAddress").data("kendoComboBox").value().length > 0) {
            assigned.push($("#defaultAddress").data("kendoComboBox").value());
        }

        let returnValue = '';
        $.each(assigned, function (index, value) {
            if (returnValue.length > 0) {
                returnValue += ';';
            }
            returnValue += value.trim();
        });

        $rootScope.$broadcast('employee-assigned', {
            assignedEmails: returnValue
        });
    };

    $scope.clearFilter = function () {
        $scope.filterType = 'D';
        $('#rdDivEmp').prop('checked', true);
        $('#txtFirstName').val('');
        $('#txtLastName').val('');
        $("#divisionInfo").data("kendoComboBox").value("");
        $("#lawfirmInfo").data("kendoComboBox").value("");
        $("#defaultAddress").data("kendoComboBox").value("");
    };

    $scope.cleanUpAfterAddDirectory = function () {
        //LSS-1905
        $scope.empGrid.dataSource.page(1);
        $scope.empGrid.refresh();
        if ($scope.addDirListView) {
            $scope.addDirListView.remove($scope.addDirListView.element.children().first());
            if ($scope.directoryWindow) {
                header = $scope.directoryWindow.element.find('.addDirectoryHeader')[0];
            } else {
                header = $('.addDirectoryHeader')[0]
            }
            header.setAttribute('style', 'display:none;');
        }
        $("#employeesGrid").show();
    }

    $scope.addListViewClosing = function (e) {
        //e.preventDefault();
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $scope.CloseAddDirectoty();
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
            $scope.CloseAddDirectoty();
        }
    }

    $scope.CloseAddDirectoty = function () {
        $("#employeesGrid").show();
        $scope.addMode = false;
        addModeopen = false;
        if ($scope.directoryWindow) {
            header = $scope.directoryWindow.element.find('.addDirectoryHeader')[0];
        } else {
            header = $('.addDirectoryHeader')[0]
        }
        header.setAttribute('style', 'display:none;');
        $('#employeesGrid').data("kendoGrid").dataSource.read();
    }

    $scope.directoryListViewDataBound = function (e) {
        console.log("directoryListViewDataBound()");
    };

    $scope.editListView = function (e) {
        //if ($scope.dirDetailDataSource == this.dataSource) {
        //    if ($scope.addMode) {
        //        //$scope.addMode = false;                
        //    } else {
        //        return;
        //    }
        //}
        $scope.dirDetailDataSource = this.dataSource;
        if ($scope.directoryWindow) {
            header = $scope.directoryWindow.element.find('li.k-state-active.directoryHeader')[0];
            if (header) {
                header.childNodes[0].data = $scope.Labels.HeadingInUpdateMode;
            }
        } else {
            $scope.Labels.DynamicHeader = $scope.Labels.HeadingInUpdateMode;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }

        this.element.find("#directoryTypeC").change(function () {
            $scope.addCompany = this.checked;

            if (this.checked) {
                $scope.CompanySelected();
            }
        });

        this.element.find("#directoryTypeP").change(function () {
            $scope.addCompany = !this.checked;
            if (this.checked) {
                document.getElementById('FirstName').removeAttribute('disabled');
                document.getElementById('MiddleName').removeAttribute('disabled');
                document.getElementById('LastName').removeAttribute('disabled');

                document.getElementById('FirstName').setAttribute('required', 'required');
                document.getElementById('LastName').setAttribute('required', 'required');
                $("#lblFirstName").addClass('requiredFieldLabel');
                $("#lblLastName").addClass('requiredFieldLabel');
                //$("#FirstName_validationMessage").show();
                //$("#LastName_validationMessage").show();
                if ($.find('span[data-for=FirstName]').length > 0) {
                    $($.find('span[data-for=FirstName]')[0]).show();
                }
                if ($.find('span[data-for=LastName]').length > 0) {
                    $($.find('span[data-for=LastName]')[0]).show();
                }

                $('#CompanyNamelbl').text($scope.Labels.Company);
                document.getElementById('CompanyName').removeAttribute('required');
                $("#CompanyName_validationMessage").hide();
                $("#CompanyNamelbl").removeClass('requiredFieldLabel');
                if ($.find('span[data-for=CompanyName]').length > 0) {
                    $($.find('span[data-for=CompanyName]')[0]).hide();
                }

            }


        });


        if (language == "en-US") {
            $("#phone").kendoMaskedTextBox({
                mask: "(999) 000-0000"
            });

            $("#cellphone").kendoMaskedTextBox({
                mask: "(999) 000-0000"
            });

            $("#fax").kendoMaskedTextBox({
                mask: "(999) 000-0000"
            });
        }

        if ((!this.dataSource.at(0).FirstName) && (!this.dataSource.at(0).FirstName)) {
            this.element.find("#directoryTypeC").click();
        } else {
            this.element.find("#directoryTypeP").click();
            document.getElementById("directoryTypeC").setAttribute('disabled', 'disabled');
            document.getElementById("directoryTypeP").setAttribute('disabled', 'disabled');
        }

        var TypeCVal;
        if (typeof $("#directoryTypeC")[0] !== "undefined") {
            TypeCVal = $("#directoryTypeC")[0].checked;
            if (TypeCVal) {
                $scope.CompanySelected();
            }
        }

        $scope.countryCtrl = this.element.find(".country").kendoComboBox({
            dataSource: $scope.sourceCountry,
            dataTextField: "Country",
            dataValueField: "CountryID"
        }).data("kendoComboBox");
        var countryVal = this.dataSource.at(0).CountryCd;
        $scope.countryCtrl.select(function (dataItem) {
            return dataItem.CountryID === countryVal;
        });

        $scope.countryCtrl.bind('change', $scope.CountryComboBoxOnChange);
        $scope.countryCtrl.bind('select', $scope.CountryComboBoxOnSelect);
        //countryCtrl.trigger("change");

        //Set state comboBox selected value from the grid
        $scope.stateCtrl = this.element.find(".state").kendoComboBox({
            dataTextField: "State",
            dataValueField: "StateCd"
        }).data("kendoComboBox");
        var stateValue = this.dataSource.at(0).StateCd;
        var setState = true;
        $scope.stateCtrl.bind('dataBound', function () {
            //if ($scope.showGrid || !setState) {
            if (!setState) {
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
                if (this.selectedIndex != -1) {
                    $scope.dirDetailDataSource.at(0).StateId = this.dataItem(this.selectedIndex).StateId;
                }
            }
        });

        $scope.stateCtrl.bind('select', $scope.StateComboBoxOnSelect);
        $scope.stateCtrl.bind('change', function (e) {

            if (this.dataItem() !== undefined) {
                if (this.dataItem().StateCd !== '')
                    $scope.dirDetailDataSource.at(0).StateCd = this.dataItem().StateCd;
                else
                    $scope.dirDetailDataSource.at(0).StateCd = "";

                if (this.dataItem().StateId !== '')
                    $scope.dirDetailDataSource.at(0).StateId = this.dataItem().StateId;
                else
                    $scope.dirDetailDataSource.at(0).StateId = -1;
            }

            if (this.text() === '') {
                $scope.dirDetailDataSource.at(0).StateCd = "";
                $scope.dirDetailDataSource.at(0).StateId = -1;
            };

            $scope.EnableVerAddressBtn();
        });
        $scope.CountryComboBoxOnChange();

        $scope.catCodeCtrl = this.element.find(".cat").kendoComboBox({
            dataSource: $scope.sourceCatCodes,
            dataTextField: "CategoryDesc",
            dataValueField: "CategoryCode"
        }).data("kendoComboBox");

        var catCodeVal;

        if (addModeopen) {
            catCodeVal = $scope.directoryCategoryCode;
        } else {
            catCodeVal = this.dataSource.at(0).CategoryCd;
        }

        $scope.catCodeCtrl.select(function (dataItem) {
            return dataItem.CategoryCode === catCodeVal;
        });

        $scope.catCodeCtrl.bind('change', $scope.CategoryCodeOnChange);
        $scope.catCodeCtrl.bind('select', $scope.CategoryCodeOnSelect);

        $scope.subCatCodeCtrl = this.element.find(".subCategory").kendoComboBox({
            dataTextField: "CategoryDesc",
            dataValueField: "CategoryCode"
        }).data("kendoComboBox");
        var subCatCodeVal = this.dataSource.at(0).SubCategoryCd;

        var setSubCatCd = true;
        $scope.subCatCodeCtrl.bind('dataBound', function () {
            if (!setSubCatCd) {
                if (this.dataSource.total() === 0) {
                    this.dataSource.insert(0, {
                        CategoryDesc: "No Valid SubCategory Codes", CategoryCode: ""
                    });
                    this.select(0);
                }
                else {
                    this.input.attr("placeholder", "Selection Required");
                    this.value(null);
                }
            }
            if (setSubCatCd) {
                setSubCatCd = false;
                if (subCatCodeVal !== "") {
                    this.select(function (dataItem) {
                        return dataItem.CategoryCode === subCatCodeVal;
                    });
                }
                else
                    this.select(0);
            }
        });

        $scope.subCatCodeCtrl.bind('select', $scope.SubCategoryOnSelect);
        $scope.CategoryCodeOnChange();

        $scope.MelissaAutoComplete();
    };

    $scope.CompanySelected = function () {
        $("#FirstName").val(null);
        $("#MiddleName").val(null);
        $("#LastName").val(null);
        document.getElementById('FirstName').setAttribute('disabled', 'disabled');
        document.getElementById('FirstName').setAttribute('class', 'form-control k-textbox');
        document.getElementById('MiddleName').setAttribute('disabled', 'disabled');
        document.getElementById('MiddleName').setAttribute('class', 'form-control k-textbox');
        document.getElementById('LastName').setAttribute('disabled', 'disabled');
        document.getElementById('LastName').setAttribute('class', 'form-control k-textbox');

        document.getElementById('FirstName').removeAttribute('required');
        document.getElementById('LastName').removeAttribute('required');

        $("#lblFirstName").removeClass('requiredFieldLabel');
        $("#lblLastName").removeClass('requiredFieldLabel');
        if ($.find('span[data-for=FirstName]').length > 0) {
            $($.find('span[data-for=FirstName]')[0]).hide()
        }
        if ($.find('span[data-for=LastName]').length > 0) {
            $($.find('span[data-for=LastName]')[0]).hide()
        }
        // $("#FirstName_validationMessage").hide();
        // $("#LastName_validationMessage").hide();
        $("#CompanyNamelbl").addClass('requiredFieldLabel');
        $('#CompanyNamelbl').text($scope.Labels.Company);

        document.getElementById('CompanyName').setAttribute('required', 'required');
        //$("#CompanyName_validationMessage").show();
        if ($.find('span[data-for=CompanyName]').length > 0) {
            $($.find('span[data-for=CompanyName]')[0]).show();
        }

    }

    $scope.directoryDetailSourceNew = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                options.success([]);
            },
            create: function (e) {

                $scope.addMode = false;
                addModeopen = false;
                e.data.models[0].LocaleId = 1;
                if (e.data.models[0].StateId == '')
                    e.data.models[0].StateId = 0;
                //Added by Manika

                var AddressVerifiedByMelissa = 'N';
                if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                    e.data.models[0].AddressVerifiedByMelissa = 'Y';
                }
                else {
                    e.data.models[0].AddressVerifiedByMelissa = 'N';
                }

                $.ajax({
                    url: commonAddDirectoryAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        empId: localStorageService.get("userProfileData").EmployeeId,
                        company: $scope.addCompany,
                        strDirectoryInfo: JSON.stringify(e.data.models[0])
                    },
                    dataType: "json",
                    success: function (result) {
                        localStorageService.add("cDirty", 'false');
                        //LSS-1904
                        $scope.addMode = false;
                        addModeopen = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                        bootbox.dialog({
                            message: "Directory entry saved successfully.",
                            title: "Directory",
                            buttons: {
                                Ok: {
                                    label: "OK",

                                    callback: function () {
                                        return;
                                    }
                                }
                            }
                        });
                        $scope.cleanUpAfterAddDirectory();
                    },
                    error: function (result) {
                        $scope.cleanUpAfterAddDirectory();
                    }
                });
                $scope.addMode = false;
                addModeopen = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        },
        requestEnd: function (e) {
            if (e.type === "read") {
                if (e.response.CategoryCd == null) {
                    e.response.CategoryCd = $scope.directoryCategoryCode;
                    e.response.SubCategoryCd = "";
                }
            }
            else {
                $scope.empGrid.refresh();
            }
        },
        batch: true,
        schema: {
            model: {
                id: "CategoryCd",
                fields: {
                    FirstName: { type: "string" },
                    LastName: { type: "string" },
                    CompanyName: { type: "string" },
                    Address1: { type: "string" },
                    City: { type: "string" },
                    PostalCode: { type: "string" },
                    Email: { validation: { email: true } },
                    VendorId: { type: "string" },
                    CategoryDescription: { type: "string" },
                    SUB_CATEGORY_DESC: { type: "string" },
                    Phone: { type: "string" },
                    StateCd: { type: "string" },
                    CountryCd: { type: "string" },
                    CellPhone: { type: "string" },
                    TaxId: { type: "string" },
                    MiddleName: { type: "string" },
                    Address2: { type: "string" },
                    Address3: { type: "string" },
                    Fax: { type: "string" },
                    AddressVerifiedByMelissa: { type: "string" }
                }
            }
        }
    });

    $scope.CountryComboBoxOnChange = function (e) {
        if (typeof $scope.countryCtrl.selectedIndex === 'undefined' || $scope.countryCtrl.selectedIndex === -1) {
            $scope.stateCtrl.setDataSource([]);
            $scope.stateCtrl.dataSource.insert(0, {
                State: "Must Select Country First", StateId: "0"
            });
            $scope.stateCtrl.select(0);
            $scope.countryCtrl.selectedIndex = 0;
        }
        else {
            if ($scope.dirDetailDataSource.at(0).CountryCd !== $scope.countryCtrl.value()) {
                $scope.dirDetailDataSource.at(0).CountryCd = $scope.countryCtrl.value();
                $scope.dirDetailDataSource.at(0).dirty = true;
            }
            $scope.EnableVerAddressBtn();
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
        $scope.dirDetailDataSource.at(0).StateCd = "";
        $scope.dirDetailDataSource.at(0).StateId = "";
    }

    $scope.StateComboBoxOnSelect = function (e) {
        $scope.dirDetailDataSource.at(0).StateCd = this.dataItem(e.item.index()).StateCd;
        $scope.dirDetailDataSource.at(0).StateId = this.dataItem(e.item.index()).StateId;
        $scope.dirDetailDataSource.at(0).dirty = true;
    }

    $scope.CategoryCodeOnChange = function (e) {
        var t = $scope.catCodeCtrl.selectedIndex;
        var t1 = $scope.catCodeCtrl.value();
        if (t > 0 && t1 !== '') {
            if ($scope.catCodeCtrl.value() == "3RD" || $scope.catCodeCtrl.value() == "OP1" || $scope.catCodeCtrl.value() == "OPC") {
                $("#divTaxrId").prop("disabled", false);
                $("#divVendorId").prop("disabled", false);
            }

            else if (($scope.catCodeCtrl.value() != "3RD" || $scope.catCodeCtrl.value() != "OP1" || $scope.catCodeCtrl.value() != "OPC") && $("#directoryTypeP")[0].checked == true) {
                $("#divTaxrId").prop("disabled", true)
                $("#divVendorId").prop("disabled", true);
            }
            else if (($scope.catCodeCtrl.value() != "3RD" || $scope.catCodeCtrl.value() != "OP1" || $scope.catCodeCtrl.value() != "OPC") && $("#directoryTypeC")[0].checked == true) {
                $("#divVendorId").prop("disabled", true);
                $("#divTaxrId").prop("disabled", false);
            }
            else {
                $("#divTaxrId").prop("disabled", false);
                $("#divVendorId").prop("disabled", false);
            }
            if (t1 == 'INS') {
                $("#divTaxrId").prop("disabled", true)
                $("#divVendorId").prop("disabled", true);
                $("#directoryTypeP").prop("checked", true);
                document.getElementById("directoryTypeC").setAttribute('disabled', 'disabled');
                document.getElementById("directoryTypeP").setAttribute('disabled', 'disabled');
                document.getElementById('FirstName').removeAttribute('disabled');
                document.getElementById('MiddleName').removeAttribute('disabled');
                document.getElementById('LastName').removeAttribute('disabled');

                document.getElementById('FirstName').setAttribute('required', 'required');
                document.getElementById('LastName').setAttribute('required', 'required');
                $("#FirstName_validationMessage").show();
                $("#LastName_validationMessage").show();
                $('#CompanyNamelbl').text($scope.Labels.Company);
                document.getElementById('CompanyName').removeAttribute('required');
                $("#CompanyName_validationMessage").hide();
            }
            else {
                document.getElementById("directoryTypeC").removeAttribute('disabled');
                document.getElementById("directoryTypeP").removeAttribute('disabled');
            }

            if (typeof $scope.catCodeCtrl.selectedIndex === 'undefined' || $scope.catCodeCtrl.selectedIndex === -1) {
                $scope.subCatCodeCtrl.setDataSource([]);
                $scope.subCatCodeCtrl.dataSource.insert(0, {
                    CategoryDesc: "Must Select Main Category Code First", CategoryCode: ""
                });
                $scope.subCatCodeCtrl.select(0);
                $scope.catCodeCtrl.selectedIndex = 0;
            }
            else {
                if ($scope.dirDetailDataSource.at(0).CategoryCd !== $scope.catCodeCtrl.value()) {
                    $scope.dirDetailDataSource.at(0).CategoryCd = $scope.catCodeCtrl.value();
                    $scope.dirDetailDataSource.at(0).dirty = true;
                }

                var dataSource = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: commonSubCategoryCodesAPI,
                            data: {
                                envID: localStorageService.get("userProfileData").EnvId,
                                categoryCode: $scope.catCodeCtrl.value()
                            }
                        }
                    }
                });
                $scope.subCatCodeCtrl.setDataSource(dataSource);
                $scope.subCatCodeCtrl.select(0);
            }
        }
    }

    $scope.CategoryCodeOnSelect = function (e) {
        $scope.dirDetailDataSource.at(0).SubCategoryCd = "";
        $scope.dirDetailDataSource.at(0).SubCategoryCd = "";
    }

    $scope.SubCategoryOnSelect = function (e) {
        $scope.dirDetailDataSource.at(0).SubCategoryCd = this.dataItem(e.item.index()).CategoryCode;
        $scope.dirDetailDataSource.at(0).dirty = true;
    }

    angular.element(document).ready(function () {
        $('#sdPanelbar').hide();
        var url = window.location.hash;
        if (url.indexOf("Common/SearchDirectory") > -1) {
            $scope.directoryCategoryCode = "";
            $scope.clearCategoryCode = "CM";

            if (localStorageService.get("userProfileData").UserGroupCode == 'TIMEKEEPER') // Add Directory button enable for CLAIM RAP JIRA-4280
                $scope.AddbtnHideForClaimRep = true;

            $scope.Open(false, false);
        }

        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        var searchFormId = Ids.split(',')[0];

        if (Ids != "SearchDirectory" && searchFormId.length > 0) {
            $scope.searchFormId = searchFormId;
        }
        $("#addDirBtn").unbind('click');
        $("#addDirBtn").bind('click', function (e) {

            $scope.addMode = false;
            addModeopen = false;
            e.preventDefault();
            //$scope.templateListviewRead = true;
            if (!addModeopen) {
                $scope.addMode = true;
                addModeopen = true;
                $("#employeesGrid").hide();
                if (!$scope.addDirListView) {
                    $scope.addDirListView = $("#addDirListView").data("kendoListView");

                    if ($scope.addDirListView._events.edit != undefined) {
                        return;
                    }
                }
                else {
                    $scope.addDirListView.remove($scope.addDirListView.element.children().first());
                    $scope.addDirListView = $("#addDirListView").data("kendoListView");
                }
                if ($scope.addDirListView._events.edit == undefined) {
                    $scope.addDirListView.unbind("edit");
                    $scope.addDirListView.bind("edit", $scope.editListView);
                    $scope.addDirListView.unbind("cancel");
                    $scope.addDirListView.bind("cancel", $scope.addListViewClosing);
                    // $scope.addDirListView.bind("save", $scope.editListView);
                }

                setTimeout(function () {
                    $scope.addDirListView.add();
                    if ($scope.directoryWindow) {
                        header = $scope.directoryWindow.element.find('.addDirectoryHeader')[0];
                    } else {
                        header = $('.addDirectoryHeader')[0]
                    }
                    header.removeAttribute('style');
                    SetFocus('directoryTypeP', 500, 1);
                }, 100);
            }

            var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
            (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();
        });


    });

    $scope.lawFirmListViewClosing = function (e) {
        $scope.detailsListViewClassName = e.sender.element[0].className.split(' ')[0];
        if (e.model.dirty && !$scope.ignoreDirty) {
            e.preventDefault();
            bootbox.dialog({
                message: $scope.Labels.NotSavedMsg,
                title: $scope.LabelsCommon.LSS,
                buttons: {
                    Yes: {
                        label: $scope.LabelsCommon.Yes,
                        callback: function () {
                            //$scope.ignoreDirty = true;
                            //$('.' + $scope.detailsListViewClassName).data("kendoListView").cancel();
                            //$scope.empGrid.refresh();
                            $scope.ignoreDirty = false;
                            $('#employeesGrid').data("kendoGrid").dataSource.read()
                        }
                    },
                    No: {
                        label: $scope.LabelsCommon.No,
                    }
                }
            });
        }
        else {
            $scope.ignoreDirty = false;
        }
    }

    $scope.GridButtonClick = function (e) {
        e.preventDefault();
        $scope.templateListviewRead = false;
        if (e.currentTarget.innerHTML.includes("fa fa-pencil") !== true) {
            $scope.EditOnExpand = false;
        } else {
            $scope.EditOnExpand = true;
        }
        $scope.empGrid.expandRow($(e.target).closest("tr"));
    }

    $scope.GetGridFilterData = function (data) {

        if (data) {
            let gridFilter = [];

            let outPair = { logic: data.logic, filters: [] };
            $.each(data.filters, function (field, outFilterValue) {
                if (outFilterValue['field']) {
                    var fieldName = $scope.GetGridFieldName(outFilterValue['field']);
                    outPair.filters.push({ field: fieldName, operators: outFilterValue['operator'], value: outFilterValue['value'] })
                } else {
                    var inPair = { logic: outFilterValue['logic'], filters: [] };
                    $.each(outFilterValue['filters'], function (field, inFilterValue) {
                        var fieldName = $scope.GetGridFieldName(inFilterValue['field']);
                        inPair.filters.push({ field: fieldName, operators: inFilterValue['operator'], value: inFilterValue['value'] })
                    });
                    gridFilter.push(inPair);
                }
            });
            gridFilter.push(outPair);

            return gridFilter;
        }
        return null;
    };

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'EmployeeId':
                return 'rowId';
            case 'CategoryCode':
                return 'category_cd';
            case 'EmployeeName':
                return 'empName';
            case 'CompanyName':
                return 'company_name';
            case 'UserGroupCd':
                return 'UserGroupCd';
            case 'CategoryDescription':
                return 'category_desc';
            case 'EmailId':
                return 'email_id';
            case 'EmployeeCd':
                return 'employee_cd';
        }
    };
}]);