lssMvcApp.controllerProvider.register("GlobalSearchCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Global Search");

    $scope.GlobalSearchLabels = commonLssService.getCurrentLabels();
    $scope.currentCompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    var searchFormMatterFlag;
    var GlobelSearchMatterFlag = "";
    $scope.searchMethod = "c";
    $scope.searchOption = String();
    $scope.searchedResult = String();
    $scope.searchedInvoiceFilters = [
        { id: "invoice_id", name: "Invoice Id" },
        { id: "matter_id", name: "Matter Id" },
        { id: "claim_number", name: "Claim Number" },
        { id: "matter", name: "Matter Name" },
        { id: "firm_invoice_no", name: "Firm Invoice Number" },
        { id: "checked_out_by_employee_name", name: "Locked By(Begin with First Name" },
        { id: "adjuster_full_name", name: "Claim Rep Name" },
        { id: "assigned_full_name", name: "Assigned Auditor(Non-Panel Only)" },
        { id: "related_matter_id", name: "Case Level Id(Non-Panel Only)" }
    ];
    $scope.searchedMatterFilters = [
         { id: "matterId", name: "Matter Id" },
        { id: "matterName", name: "Matter Name" },
        { id: "claimNumber", name: "Claim Number" },
        { id: "caseLevel", name: "Case Level" }
    ];
    $scope.searchedPersonFilters = [
        { id: "FIRST_NAME", name: "First Name" },
        { id: "LAST_NAME", name: "Last Name" },
        { id: "USERID", name: "User Id" },
        { id: "EMPLOYEE_CD", name: "Timekeeper Initials" },
        { id: "EMAIL_ADDRESS", name: "Email Address" },
        { id: "PHONE_NO", name: "Phone" },
        { id: "CELL_PHONE_NO", name: "Cell Phone" },
        { id: "FAX_NO", name: "Fax" },
    ];

    if ($scope.currentCompanyTypeCode === 'D') {
        $scope.searchedPersonFilters[3].name = 'Employee Code';
    }
    /******************************/////// PERSON GRID OPTIONS */
    $scope.PersonGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Person Grid Export', 'PersonGrid'));

    $scope.LoadPersonGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                options.success([]);
            }
        },
        pageSize: $scope.PersonGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "EmployeeId",
                fields: {
                    EmployeeId: {
                        editable: false, type: "number"
                    },
                    LastName: {
                        editable: false, type: "string"
                    },
                    FirstName: {
                        editable: false, type: "string"
                    },
                    MiddleInitial: {
                        editable: false, type: "string"
                    },
                    EmailAddress: {
                        editable: false, type: "string"
                    },
                    PositionTitle: {
                        editable: false, type: "string"
                    },
                    PhoneNo: {
                        editable: false, type: "string"
                    },
                    CellPhoneNo: {
                        editable: false, type: "string"
                    },
                    FaxNo: {
                        editable: false, type: "string"
                    },
                    UserId: { editable: false, type: "string" },
                    EmployeeCd: { editable: false, type: "string" }
                }
            }
        }
    });

    $scope.PersonGridOptions.dataSource = $scope.LoadPersonGrid;

    $scope.PersonGridOptions.columns = [
                        {
                            field: "LastName", title: "Last Name", template: '<a href="##" ng-click="ResultClick(\'p\',\'#=EmployeeCd#|#=UserId#\', $event)">#=LastName#</a>'
                        },
                        {
                            field: "FirstName", title: "First Name"
                        },
                        {
                            field: "MiddleInitial", title: "Middle Initials"
                        },
                            {
                                field: "EmailAddress", title: "Email Address"
                            },
                            {
                                field: "PositionTitle", title: "Position Title"
                            },
                            {
                                field: "PhoneNo", title: "Phone No",attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}
                            },
                            {
                                field: "CellPhoneNo", title: "Cell Phone No",attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}
                            },
                        {
                            field: "FaxNo", title: "Fax No",
                        },
                            {
                                field: "UserId", title: "User Id",attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}
                            },
                                {
                                    field: "EmployeeCd", title: "TK Initials"
                                }
    ];

    $scope.PersonGridOptions.autoBind = true;
    $scope.PersonGridOptions.editable = false;
    /******************************/////// END OF PERSON GRID OPTIONS */
    angular.element(document).ready(function () {
        var url = window.location.hash;
        var paramValues = url.substring(url.lastIndexOf('/') + 1);
        var values = paramValues.split(',');
        var searchFormSearchValue = values[2];
        var searchFormType = values[1];
        var startSearch = false;
        //if (values.length >= 3)
        //    var searchFormSearchValue = values[0];
        //var SearchInvoiceID = localStorageService.get("SearchInvoiceID");
        localStorageService.remove("SearchInvoiceID");
        if (values.length >= 3)
            searchFormMatterFlag = values[3];

        if (typeof searchFormType !== 'undefined') {
            $scope.searchOption = searchFormType.substr(0, 1).toLowerCase();
            startSearch = true;
        }


        if (typeof searchFormMatterFlag !== 'undefined') {
            GlobelSearchMatterFlag = searchFormMatterFlag;
            searchFormMatterFlag = '';
        }

        //var url = window.location.hash;
        //var values = url.substring(url.lastIndexOf('/') + 1);

        //if (values.length >= 3)
        //    var searchFormSearchValue = values[2];
        //var SearchInvoiceID = localStorageService.get("SearchInvoiceID");
        //localStorageService.remove("SearchInvoiceID");

        //if (values.length >= 2)
        //    var searchFormType = values[1];
        //if (values.length >= 4)
        //    searchFormMatterFlag = values[3];
        //var startSearch = false;
        //if (typeof searchFormType !== 'undefined') {
        //    $scope.searchOption = searchFormType.substr(0, 1).toLowerCase();
        //    startSearch = true;
        //}
        if (typeof searchFormSearchValue !== 'undefined') {
            if ($scope.searchOption === "#") {
                $scope.searchOption = 'i';
            }
            switch ($scope.searchOption) {
                case 'c': //Claim
                    var GloablsearchValue = localStorageService.get("GloablsearchValue");
                    $("#searchClaimValue").val(GloablsearchValue);
                    $scope.searchMethod = "c";
                    break;
                    //case 'd': //Documents
                    //    break;
                case 'i': //Invoices
                    //if (SearchInvoiceID != null) {
                    //    $scope.searchInvoiceValue = SearchInvoiceID;
                    //    $("#searchInvoiceValue").val(SearchInvoiceID);
                    //} else {
                    var GloablsearchValue = localStorageService.get("GloablsearchValue");
                    $scope.searchInvoiceValue = GloablsearchValue;
                    $("#searchInvoiceValue").val(GloablsearchValue);
                    //}
                    break;
                case 'm': //Matters
                    var GloablsearchValue = localStorageService.get("GloablsearchValue");
                    $("#searchMatterValue").val(GloablsearchValue);
                    $scope.searchMatterValue = searchFormSearchValue;
                    $scope.searchMatterValue = GloablsearchValue;
                    $scope.searchMethod = "c";
                    $("#searchMethodB").prop("checked", false);
                    $("#searchMethodC").prop("checked", true);
                    $("#searchMethodE").prop("checked", false);
                    break;
                case 'p': //People
                    var GloablsearchValue = localStorageService.get("GloablsearchValue");
                    $("#searchPersonValue").val(GloablsearchValue);
                    break;
            }
            localStorageService.remove("GloablsearchValue");
            startSearch = true;
        }

        $scope.invoiceDivisionMultiselectOptions = {
            dataTextField: "Division",
            dataValueField: "DivisionID",
            valuePrimitive: false,
            dataSource: new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        options.success([]);
                    }
                }
            })
        };

        $scope.invoiceFirmMultiselectOptions = {
            dataTextField: "Firm",
            dataValueField: "FirmID",
            valuePrimitive: false,
            dataSource: new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        options.success([]);
                    }
                }
            })
        };

        $scope.invoicePhaseMultiselectOptions = {
            dataTextField: "Phase",
            dataValueField: "PhaseCd",
            valuePrimitive: false,
            dataSource: new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        options.success([]);
                    }
                }
            })
        };
        $scope.invoiceSelectedValues = {
            divisions: [],
            firms: [],
            phases: []
        };

        $scope.matterDivisionMultiselectOptions = {
            dataTextField: "Division",
            dataValueField: "DivisionID",
            valuePrimitive: false,
            maxSelectedItems: 1,
            dataSource: new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        options.success([]);
                    }
                }
            }),
            change: function () {
                $scope.matterDivOfSelectedIds = [];
                if ($scope.matterDivisionSelectedIds.length > 0) {
                    $scope.matterDivOfMultiselectOptions.dataSource.filter({ field: "DivisionId", operator: "eq", value: $scope.matterDivisionSelectedIds[0].DivisionId });
                }
                else {
                    $scope.matterDivOfMultiselectOptions.dataSource.filter({ field: "DivisionId", operator: "eq" });
                }
            }
        };
        $scope.matterDivisionSelectedIds = [];

        $scope.matterDivOfMultiselectOptions = {
            dataTextField: "DivisionOffice",
            dataValueField: "DivisionOfficeId",
            valuePrimitive: false,
            maxSelectedItems: 1,
            dataSource: new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        options.success([]);
                    }
                }
            })
        };
        $scope.matterDivOfSelectedIds = [];

        $scope.matterFirmMultiselectOptions = {
            dataTextField: "Firm",
            dataValueField: "FirmID",
            valuePrimitive: false,
            maxSelectedItems: 1,
            dataSource: new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        options.success([]);
                    }
                }
            })
        };
        $scope.matterFirmSelectedIds = [];


        $scope.invoiceDivisionMultiselectOptions.dataSource.read();
        $scope.invoiceFirmMultiselectOptions.dataSource.read();
        $scope.invoicePhaseMultiselectOptions.dataSource.read();
        $scope.matterDivisionMultiselectOptions.dataSource.read();
        $scope.matterDivOfMultiselectOptions.dataSource.read();
        $scope.matterFirmMultiselectOptions.dataSource.read();

        $.ajax({
            url: globalSearchSupportDataAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                companyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
                companyId: localStorageService.get("userProfileData").CompanyId,
                empId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.invoiceDivisionMultiselectOptions.dataSource.data(result.Divisions);
                $scope.invoiceFirmMultiselectOptions.dataSource.data(result.Firms);
                $scope.invoicePhaseMultiselectOptions.dataSource.data(result.Phases);

                $scope.matterDivisionMultiselectOptions.dataSource.data(result.Divisions);
                $scope.matterDivOfMultiselectOptions.dataSource.data(result.DivisionOffices);
                $scope.matterFirmMultiselectOptions.dataSource.data(result.Firms);
            },
            error: function (result) {

            }
        });

        $('#invoiceFilter').kendoDropDownList({
            dataTextField: "name",
            dataValueField: "id",
            dataSource: {
                data: $scope.searchedInvoiceFilters
            },
            animation: false
        });
        $('#matterFilter').kendoDropDownList({
            dataTextField: "name",
            dataValueField: "id",
            dataSource: {
                data: $scope.searchedMatterFilters
            },
            animation: false,
            change: function () {
                if ($scope.matterFilter == 'matterId' || $scope.matterFilter == 'caseLevel') {
                    $("#searchMethodB").prop("checked", false);
                    $("#searchMethodC").prop("checked", false);
                    $("#searchMethodE").prop("checked", true);

                    $("#searchMethodB").prop("disabled", true);
                    $("#searchMethodC").prop("disabled", true);
                }
                else {
                    $("#searchMethodB").prop("disabled", false);
                    $("#searchMethodC").prop("disabled", false);
                }
            }
        });
        $('#personFilter').kendoDropDownList({
            dataTextField: "name",
            dataValueField: "id",
            dataSource: {
                data: $scope.searchedPersonFilters
            },
            animation: false
        });

        if ($scope.currentCompanyTypeCode === 'D') {
            $scope.PersonGridOptions.columns[9].title = 'Employee Code';
        }

        if (startSearch) {
            setTimeout(function () {
                $scope.fromReady = true;
                $scope.Search();
            }, 1000);
        } else {
            $("#myMatters").prop("checked", true);
        }
    });

    $scope.Search = function () {
        if ($scope.searchOption === "#") {
            $scope.searchOption = 'i';
        }
        $scope.searchedResult = $scope.searchOption;
        //if ($scope.searchOption == "m") {
        //    $scope.isFindClicked = true;
        //    $scope.LoadMattersListGrid.read();
        //}
        //else {
        $.ajax({
            url: globalSearchAPI,
            data: $scope.GetAjaxData(),
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                switch ($scope.searchOption) {
                    case 'c': //Claim
                        $scope.LoadClaimsListGrid.data(result.ClaimData);
                        break;
                    case 'd': //Documents

                        break;
                    case 'i': //Invoices
                        $scope.InvoicesDataSource.data(result.InvoicesData);
                        break;
                    case 'm': //Matters
                        $scope.LoadMattersListGrid.data(result.MattersData.MatterList);
                        break;
                    case 'p': //People
                        $scope.LoadPersonGrid.data(result.PersonData);
                        break;
                    default: //All
                        $scope.LoadClaimsListGrid.data(result.ClaimData);

                        $scope.InvoicesDataSource.data(result.InvoicesData);
                        $scope.LoadMattersListGrid.data(result.MattersData.MatterList);
                        $scope.LoadPersonGrid.data(result.PersonData);
                        break;
                }

                $scope.CollapsePanelBar();
            },
            error: function (result) {

            }
        });
        //}
    }

    $scope.CollapsePanelBar = function () {
        var panelBar = $("#panelbar").data("kendoPanelBar");
        if (panelBar) {
            panelBar.select(panelBar.element.children("li")[0]);
            var item = panelBar.select();

            if (item.hasClass("k-state-active")) {
                panelBar.collapse(item);
            }
        }
    }

    $scope.GetAjaxData = function () {
        return {
            option: $scope.searchOption,
            parameters: $scope.GetAjaxParameters()
        };
    }

    $scope.GetAjaxParameters = function () {
        var profileData = localStorageService.get("userProfileData");
        switch ($scope.searchOption) {
            case 'c': //Claim
                return kendo.stringify({
                    searchValue: $("#searchClaimValue").val(),
                    searchMethod: $scope.searchMethod
                });
                //case 'd': //Documents
                //    return "";
            case 'i': //Invoices
                if (!$scope.fromReady) {
                    $scope.searchInvoiceValue = $("#searchInvoiceValue").val();
                }
                else {
                    $scope.fromReady = false;
                    if (typeof $scope.searchInvoiceValue == 'undefined' || $scope.searchInvoiceValue == null) {
                        $scope.searchInvoiceValue = $("#searchInvoiceValue").val();
                    }
                }
                var filter = $('#invoiceFilter').data('kendoDropDownList');

                let divisions = $.map($scope.invoiceSelectedValues.divisions, function (value, index) {
                    return value.DivisionId;
                }).join(',');
                let firms = $.map($scope.invoiceSelectedValues.firms, function (value, index) {
                    return value.FirmId;
                }).join(',');
                let phases = $.map($scope.invoiceSelectedValues.phases, function (value, index) {
                    return value.PhaseCd;
                }).join(',');

                var receiptFrom = ($('#receiptFrom').data('kendoDatePicker')) ? kendo.toString($('#receiptFrom').data('kendoDatePicker').value(), "MM/dd/yyyy") : null;
                var receiptTo = ($('#receiptTo').data('kendoDatePicker')) ? kendo.toString($('#receiptTo').data('kendoDatePicker').value(), "MM/dd/yyyy") : null;
                var invoiceFrom = ($('#invoiceFrom').data('kendoDatePicker')) ? kendo.toString($('#invoiceFrom').data('kendoDatePicker').value(), "MM/dd/yyyy") : null;
                var invoiceTo = ($('#invoiceTo').data('kendoDatePicker')) ? kendo.toString($('#invoiceTo').data('kendoDatePicker').value(), "MM/dd/yyyy") : null;
                var finalizedFrom = ($('#finalizedFrom').data('kendoDatePicker')) ? kendo.toString($('#finalizedFrom').data('kendoDatePicker').value(), "MM/dd/yyyy") : null;
                var finalizedTo = ($('#finalizedTo').data('kendoDatePicker')) ? kendo.toString($('#finalizedTo').data('kendoDatePicker').value(), "MM/dd/yyyy") : null;
                GlobelSearchMatterFlag = "";

                $scope.whereClause = "WHERE inv.phase_cd LIKE '%'";
                return kendo.stringify({
                    divisions: divisions,
                    firms: firms,
                    phases: phases,
                    searchValue: $scope.searchInvoiceValue,
                    filter: filter.value(),
                    searchMethod: $scope.searchMethod,
                    UseOr: $scope.UseOr,
                    receiptFrom: receiptFrom,
                    receiptTo: receiptTo,
                    invoiceFrom: invoiceFrom,
                    invoiceTo: invoiceTo,
                    finalizedFrom: finalizedFrom,
                    finalizedTo: finalizedTo,
                    GlobelSerchFlag: GlobelSearchMatterFlag
                });
            case 'm': //Matters
                $scope.isFindClicked = true;
                return $scope.takeGridData();
            case 'p': //People
                return kendo.stringify({
                    searchValue: $("#searchPersonValue").val(),
                    searchMethod: $scope.searchMethod,
                    searchField: $('#personFilter').data("kendoDropDownList").value(),
                    GlobelSerchFlag: GlobelSearchMatterFlag
                });
        }
    }

    $scope.ClearFilter = function () {
        //claim
        $("#searchClaimValue").val("");

        //Invoice
        $("#searchInvoiceValue").val("");
        $('#divisionitems').data("kendoMultiSelect").value([]);
        $('#firmitems').data("kendoMultiSelect").value([]);
        $('#phaseitems').data("kendoMultiSelect").value([]);
        $("#rdBeginsWith").prop("checked", false);
        $("#rdContains").prop("checked", false);
        $("#rdExactMatch").prop("checked", false);

        $('#receiptFrom').data('kendoDatePicker').value("");
        $('#receiptTo').data('kendoDatePicker').value("");
        $('#invoiceFrom').data('kendoDatePicker').value("");
        $('#invoiceTo').data('kendoDatePicker').value("");
        $('#finalizedFrom').data('kendoDatePicker').value("");
        $('#finalizedTo').data('kendoDatePicker').value("");

        $('#receiptFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#receiptFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#receiptTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#receiptTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $('#invoiceFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#invoiceFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#invoiceTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#invoiceTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $('#finalizedFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#finalizedFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#finalizedTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#finalizedTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        var comboSelectInvoice = $('#invoiceFilter').data('kendoDropDownList');
        comboSelectInvoice.select(0);
        $("#lblUseOr").prop("checked", false);

        //Matter
        $('#matterDivisionMultiselect').data("kendoMultiSelect").value([]);
        $('#matterDivOfMultiselect').data("kendoMultiSelect").value([]);
        $('#matterFirmMultiselect').data("kendoMultiSelect").value([]);
        $("#searchMatterValue").val("");
        $("#searchMethodB").prop("checked", false);
        $("#searchMethodC").prop("checked", false);
        $("#searchMethodE").prop("checked", false);
        $("#myMatters").prop("checked", false);
        $("#excludeClosedMatters").prop("checked", false);
        var comboSelectMatter = $('#matterFilter').data('kendoDropDownList');
        comboSelectMatter.select(0);

        //person
        var comboSelectperson = $('#personFilter').data('kendoDropDownList');
        comboSelectperson.select(0);
        $("#searchPersonValue").val("");

        GlobelSearchMatterFlag = "";
    }

    /******************************/////// CLAIM LIST GRID OPTIONS */
    $scope.ClaimListGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS ClaimList Grid Export', 'ClaimListGrid'));

    $scope.LoadClaimsListGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                options.success([]);
            }
        },
        pageSize: $scope.ClaimListGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "",
                fields: {
                    claim_number: { editable: false, nullable: false },
                    last_updated_dtm: { editable: false, nullable: true, type: "Date" },
                    matter_id: { editable: false, nullable: true, type: "number" },
                    matter_name: { editable: false, nullable: true },
                    effective_dt: { editable: false, nullable: true, type: "Date" },
                    lead_claim: { editable: false, nullable: true },
                    lead_matter: { editable: false, nullable: true }
                }
            }
        }
    });

    $scope.ClaimListGridOptions.dataSource = $scope.LoadClaimsListGrid;

    if ($scope.currentCompanyTypeCode === 'D') {
        $scope.ClaimListGridOptions.columns = [{ field: "claim_number", title: $scope.GlobalSearchLabels.grdClaimNumber, template: "<a href=\"##\" ng-click=\"ResultClick('c','#=kendo.toString(StringReplace(claim_number))#', $event);\">#=claim_number#</a>" },
        { field: "last_updated_dtm", title: $scope.GlobalSearchLabels.grdLastUpdatedDate, template: "#=kendo.toString(kendo.parseDate(last_updated_dtm), 'MM/dd/yyyy hh:mm tt')#" },
        { field: "matter_id", title: $scope.GlobalSearchLabels.grdMatterId },
        { field: "matter_name", title: $scope.GlobalSearchLabels.grdMatterName },
        { field: "effective_dt", title: $scope.GlobalSearchLabels.grdEffDate, template: "#=(effective_dt== null) ? ' ' : kendo.toString(kendo.parseDate(effective_dt), 'MM/dd/yyyy hh:mm tt')#" },
        { field: "lead_claim", title: $scope.GlobalSearchLabels.grdLeadClaim },
        { field: "lead_matter", title: $scope.GlobalSearchLabels.grdLeadMatter }
        ];
    } else {
        $scope.ClaimListGridOptions.columns = [{ field: "claim_number", title: $scope.GlobalSearchLabels.grdClaimNumber },
        { field: "last_updated_dtm", title: $scope.GlobalSearchLabels.grdLastUpdatedDate, template: "#=kendo.toString(kendo.parseDate(last_updated_dtm), 'MM/dd/yyyy hh:mm tt')#" },
        { field: "matter_id", template: '<a href="##" ng-click="ShowMatterInfoPopup(#=matter_id#, ' + localStorageService.get("userProfileData").CompanyId + ')">#=matter_id#</a>', title: $scope.GlobalSearchLabels.grdMatterId },
        { field: "matter_name", title: $scope.GlobalSearchLabels.grdMatterName },
        { field: "effective_dt", title: $scope.GlobalSearchLabels.grdEffDate, template: "#=(effective_dt== null) ? ' ' : kendo.toString(kendo.parseDate(effective_dt), 'MM/dd/yyyy hh:mm tt')#" },
        { field: "lead_claim", title: $scope.GlobalSearchLabels.grdLeadClaim },
        { field: "lead_matter", title: $scope.GlobalSearchLabels.grdLeadMatter }
        ];
    }

    $scope.ClaimListGridOptions.autoBind = true;
    $scope.ClaimListGridOptions.editable = false;
    /******************************/////// END OF CLAIM LIST GRID OPTIONS */

    /******************************/////// INVOICES GRID OPTIONS */
    $scope.InvoicesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Invoices Grid Export', 'InvoicesGrid'));

    $scope.InvoicesDataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                options.success([]);
            }
        },
        batch: true,
        pageSize: $scope.InvoicesGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "InvoiceID",
                fields: {
                    InvoiceDate: { type: "string", nullable: true },
                    ReceivedDate: { type: "string", nullable: true },
                    OriginalAmount: { type: "number", nullable: true },
                    MatterName: { type: "string", nullable: true },
                    MatterID: { type: "number", nullable: true },
                    InvoiceID: { type: "number", nullable: true },
                    ClaimNumber: { type: "string", nullable: true },
                    FirmID: { type: "string", nullable: true },
                    FirmInvoiceNumber: { type: "string", nullable: true },
                    PhaseName: { type: "string", nullable: true },
                    PhaseCd: { type: "string", nullable: true },
                    CheckNumber: { type: "string", nullable: true },
                    PaymentDate: { type: "string", nullable: true },
                    Currency: { type: "string", nullable: true }
                }
            }
        }
    });

    $scope.InvoicesGridOptions.dataSource = $scope.InvoicesDataSource;
    $scope.InvoicesGridOptions.autoBind = true;

    $scope.InvoicesGridOptions.columns = [
        //{
        //    field: "ReceivedDate",
        //    title: "Received"
        //},
        {
            field: "InvoiceDate",
            title: "Invoice Date"
        },
        {
            field: "OriginalAmount",
            title: "Amount",
            width: "100px"
        }, {
            field: "MatterName",
            title: "Matter Name",
            width: "150px"
        }, {
            field: "MatterID",
            template: '<a href="##" ng-click="ShowMatterInfoPopup(#=MatterID#, #=FirmID#, $event)">#=MatterID#</a>',
            title: "Matter ID"
        }, {
            field: "InvoiceID",
            title: "Invoice ID"
        }, {
            field: "ClaimNumber",
            title: "Claim #"
        }, {
            field: "FirmInvoiceNumber",
            title: "Firm No."
        }, {
            field: "PhaseCd",
            title: "Phase"
        }

        //, {
        //    field: "CheckNumber",
        //    title: "Check Number"
        //}, {
        //    field: "PaymentDate",
        //    title: "Payment Date"
        //}
        //, {
        //    field: "Currency",
        //    title: "Currency"
        //}
    ];
    /******************************/////// END OF INVOICES GRID OPTIONS */

    /******************************/////// MATTER GRID OPTIONS */
    $scope.MatterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Search Grid Export', 'matterGrid'));

    $scope.LoadMattersListGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                options.success([]);
            }
            //read: {
            //    url: getMattersAPI
            //},
            //parameterMap: function (data, type) {
            //    var sort = $scope.matterGrid.dataSource.sort();
            //    gridsortColumn = $scope.GetGridSortColumn(sort);
            //    $scope.gridData = $scope.takeGridData(gridsortColumn);

            //    if (type === "read") {
            //        if ($scope.isFindClicked === true) {
            //            $scope.gridData.iFirstRow = 0;
            //            $scope.gridData.iLastRow = data.take;
            //            $scope.isFindClicked = false;
            //        }
            //        else {
            //            $scope.gridData.iFirstRow = data.skip + 1;
            //            $scope.gridData.iLastRow = data.skip + data.take;
            //        }
            //        return $scope.gridData;
            //    }
            //}
        },
        pageSize: $scope.MatterGridOptions.pageable.pageSize,
        //serverPaging: true,
        schema: {
            data: "MatterList",
            model: {
                id: "MatterId",
                fields: {
                    MatterId: { editable: false, nullable: false, type: "number" },
                    MatterName: { type: "string", editable: false, nullable: true },
                    FirmName: { type: "string", editable: false },
                    FirmId: { type: "number", editable: false },
                    ClaimNumber: { type: "string", editable: false },
                    LOB: { type: "string", editable: false },
                    Venue: { type: "string", editable: false },
                    AgeofCase: { type: "number", editable: false },
                    Budget: { type: "string", editable: false },
                    Reserve: { type: "number", editable: false },
                    Paid: { type: "number", editable: false },
                    TrialDate: { editable: false, type: "Date" },
                    ClaimRep: { type: "string", editable: false },
                }
            },
            total: "TotalRows"
        }
    });

    $scope.MatterGridOptions.dataSource = $scope.LoadMattersListGrid;

    $scope.MatterGridOptions.autoBind = true;

    $scope.MatterGridOptions.columns = [{ field: "MatterId", template: '<a href="##" ng-click="ResultClick(\'m\',\'#=MatterId#,#=FirmId#\', $event)">#=MatterId#</a>', title: "Matter Id" },
                                        { field: "MatterName", title: "Matter Name" },
                                        { field: "FirmName", title: "Firm Name", minScreenWidth: mobileWidth },
                                        { field: "FirmId", title: "FirmId", minScreenWidth: mobileWidth },
                                        { field: "ClaimNumber", title: "Claim Number" },
                                        { field: "LOB", title: "LOB", minScreenWidth: mobileWidth },
                                        { field: "Venue", title: "Venue", minScreenWidth: tabletWidth },
                                        { field: "AgeofCase", title: "AgeofCase", minScreenWidth: tabletWidth },
                                        { field: "Budget", title: "Budget", minScreenWidth: tabletWidth },
                                        { field: "Reserve", title: "Reserve", minScreenWidth: tabletWidth },
                                        { field: "Paid", title: "Paid", minScreenWidth: tabletWidth },
                                        { field: "TrialDate", title: "TrialDate", template: "#= (TrialDate === null?' ':kendo.toString(kendo.parseDate(TrialDate), 'MM/dd/yyyy'))#", minScreenWidth: tabletWidth },
                                        { field: "ClaimRep", title: "ClaimRep", minScreenWidth: mobileWidth }];

    /******************************/////// END OF MATTER GRID OPTIONS */



    $scope.ResultClick = function (type, id, $event) {
        $event.preventDefault();
        var url = '';
        if (id === 'showMore') { // Go to Global Search page
            url = 'Common/GlobalSearch';
        }
        else { // Go to a landing page
            switch (type) {
                case 'c': //Claim
                    url = 'Admin/Claimlist';
                    break;
                case 'd': //Documents
                    url = 'Common/GlobalSearch'; //////////////Has to be checked!
                    break;
                case 'i': //Invoices
                    url = 'Invoice/ResponseHome';
                    break;
                case 'm': //Matters
                    url = 'Matter/Matter/MatterInfo/' + id;
                    redirectToUrl(returnFullUrl(url), false);
                    return;
                case 'p': //People
                    url = 'Admin/Lawfirm';
                    break;
            }
        }
        $scope.GoToGlobalSearch(url, type, id);
    };
    $scope.GoToGlobalSearch = function (url, type, id) {
        //        var form = $('<form action="' + returnFullUrl(url) + '" method="post">' +
        //'<input type="hidden" name="id" value="' + id + '" />' +
        //'<input type="hidden" name="type" value="' + type + '" />' +
        //'<input type="hidden" name="searchValue" value="' + $("#GlobalSearchTextbox").val() + '" />' +
        //'</form>');
        //        $('body').append(form);
        //        form.submit();
        var url = returnFullUrl(url) + '/' + id + ',' + type + ',' + $("#GlobalSearchTextbox").val();
        window.location.href = url;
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
    }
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
    }
    $scope.receiptFromOptions = {
        change: function () {
            $scope.fromDateChange('receipt');
        }
    };
    $scope.receiptToOptions = {
        change: function () {
            $scope.toDateChange('receipt');
        }
    };
    $scope.invoiceFromOptions = {
        change: function () {
            $scope.fromDateChange('invoice');
        }
    };
    $scope.invoiceToOptions = {
        change: function () {
            $scope.toDateChange('invoice');
        }
    };
    $scope.finalizedFromOptions = {
        change: function () {
            $scope.fromDateChange('finalized');
        }
    };
    $scope.finalizedToOptions = {
        change: function () {
            $scope.toDateChange('finalized');
        }
    };
    $scope.takeGridData = function () {
        var matterId = 0;
        var caseLevel = 0;
        var matterName = "";
        var claimNo = "";
        var includeMatters = "N";
        var excludeClosedMatters = "N";
        var divId = $scope.matterDivisionSelectedIds.length > 0 ? $scope.matterDivisionSelectedIds[0].DivisionId : 0;
        var divOfficeId = $scope.matterDivOfSelectedIds.length > 0 ? $scope.matterDivOfSelectedIds[0].DivisionOfficeId : 0;
        var firmName = $scope.matterFirmSelectedIds.length > 0 ? $scope.matterFirmSelectedIds[0].Firm : "";
        if (firmName == '' && localStorageService.get("userProfileData").CompanyTypeCode != 'D') {
            firmName = localStorageService.get("userProfileData").CompanyName;

        }
        var searchPhrase = '';
        if (typeof $scope.searchMatterValue !== 'undefined') {
            searchPhrase = $scope.searchMatterValue;
            switch ($scope.searchMethod) {
                case 'b': matterFilter
                    searchPhrase = searchPhrase + '%';
                    break;
                case 'c':
                    searchPhrase = '%' + searchPhrase + '%';
                    break;
            }
        }
        var filter = $('#matterFilter').data('kendoDropDownList');
        var gridFilterString = $scope.searchMethod

        switch (filter.value()) {
            case "matterId":
                //matterId = searchPhrase;
                if (typeof $scope.searchMatterValue === 'undefined' || $scope.searchMatterValue == '') {
                    matterId = 0;
                    gridFilterString = "";
                }
                else {
                    matterId = $scope.searchMatterValue;
                    gridFilterString = $scope.searchMethod
                }
                break;
            case "matterName":
                matterName = searchPhrase;
                break;
            case "claimNumber":
                claimNo = searchPhrase;
                break;
            case "caseLevel":
                //caseLevel = searchPhrase;
                caseLevel = $scope.searchMatterValue;
                break;
        }
        if ($('#myMatters').is(':checked')) {
            includeMatters = "Y";
        }
        if ($('#excludeClosedMatters').is(':checked')) {
            excludeClosedMatters = "Y";
        }
        return kendo.stringify({
            divOfficeId: divOfficeId,
            includeMatters: includeMatters,
            excludeMatters: excludeClosedMatters,
            matterId: matterId,
            caseLevel: caseLevel,
            iDivisionId: divId,
            matterName: matterName,
            claimNumber: claimNo,
            firmName: firmName,
            GlobelSerchFlag: GlobelSearchMatterFlag,
            gridFilterString: gridFilterString
        });
    }
    $scope.ShowMatterInfoPopup = function (matterId, firmId, $event) {
        $event.preventDefault();
        localStorageService.add("HideSaveAndCancelButtons", true);
        var params = { "matterId": matterId, "firmId": firmId, 'PopupIndicator': 'POPUP' };
        commonLssService.setPopupParameters(params);
        //var _url = returnAppUrl(true) + "?popup=/Matter/Matter/MatterInfo/" + matterId + "," + firmId + ",POPUP";
        //showInModalWindow($("#dialog"), "Matter Information", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/MatterInformationPage.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Matter Information", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
    }

}]);


function StringReplace(stringToModify) {
    return stringToModify.replace(/'/g, "\\'");
}