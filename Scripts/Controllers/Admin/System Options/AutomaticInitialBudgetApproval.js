lssMvcApp.controllerProvider.register("AutomaticInitialBudgetApprovalCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    commonLssService.setTitle("Automatic Initial Budget Approval");
    var Env = localStorageService.get("userProfileData").EnvId;
    $scope.Labels = commonLssService.getCurrentLabels();
    var preventAction = false;
    debugger
    $scope.IninitalBudgetApprovalGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Automatic Ininital Budget Approval Export', 'IninitalBudgetApprovalGrid'));

    $scope.LoadIninitalBudgetApprovalGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetAutomaticInitialBudgetApprovalAPI,
                    dataType: "json",
                    data: {
                        envId: Env,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        debugger
                        // $scope.budgetdetails = result;
                        options.success(result);
                    },
                    error: function (result) {
                        debugger
                    }
                });
            },
            create: function (options) {
                debugger
                preventAction = false;
                insertUpdDelAutoBudgetApproval('I', options, 0);
            },
            update: function (options) {
                debugger
                preventAction = false;
                insertUpdDelAutoBudgetApproval('U', options, options.data.INITIAL_BUDGET_APPROVAL_ID);
            }
        },
        pageSize: $scope.IninitalBudgetApprovalGridOptions.pageable.pageSize,

        schema: {
            model: {
                id: "INITIAL_BUDGET_APPROVAL_ID",
                fields: {
                    INITIAL_BUDGET_APPROVAL_ID: {
                        nullable: false,
                    },
                    FIRM_ID: { editable: true, nullable: false },
                    FIRM_NAME: { editable: true, nullable: false },
                    LineOfBusinessCD: { editable: true, nullable: false },
                    LineOfBusinessName: { editable: true, nullable: false },
                    DivisionID: { editable: true, nullable: false },
                    DivisionName: { editable: true, nullable: false },
                    MATTER_ID: { editable: true, nullable: false, defaultValue: 0 },
                    INITIAL_BUDGET_AMOUNT: { editable: false, nullable: false, defaultValue: 0 },
                    FEE_AMOUNT: { editable: true, nullable: false, defaultValue: 0 },
                    EXPENSE_AMOUNT: { editable: true, nullable: false, defaultValue: 0 },
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.IninitalBudgetApprovalGridOptions.dataSource = $scope.LoadIninitalBudgetApprovalGrid;
    $scope.IninitalBudgetApprovalGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.Labels.lblLawfirm

    $scope.IninitalBudgetApprovalGridOptions.columns = [
        { field: "INITIAL_BUDGET_APPROVAL_ID", title: "INITIAL_BUDGET_APPROVAL_ID", hidden: true, menu: false },
        { field: "FIRM_ID", title: "COMPANY_ID", hidden: true, menu: false },
        { field: "FIRM_NAME", title: $scope.Labels.AIBA_Lawfirm, editor: LawFirmTypeDropDownEditor },
        { field: "LINE_OF_BUSINESS_CD", title: "LINE OF BUSINESS CD", hidden: true, menu: false },
        { field: "LINE_OF_BUSINESS_DESC", title: $scope.Labels.AIBA_LOB, editor: lobDescEditor },
        { field: "DIVISION_ID", title: "DIVISION_ID", hidden: true, menu: false },
        { field: "DIVISION_NAME", title: $scope.Labels.AIBA_Division, editor: DivisionDropDownEditor },
        { field: "MATTER_ID", attributes: { "class": "textalignright" }, title: $scope.Labels.AIBA_MatterId },
        { field: "INITIAL_BUDGET_AMOUNT", title: $scope.Labels.AIBA_InitialBudgetAMT, format: "{0:n2}", attributes: { "class": "textalignright" }, },
        { field: "FEE_AMOUNT", title: $scope.Labels.AIBA_FeeAMT, format: "{0:n2}", validation: { min: 0 }, attributes: { "class": "textalignright" } },
        { field: "EXPENSE_AMOUNT", title: $scope.Labels.AIBA_ExpenseAMT, format: "{0:n2}", validation: { min: 0 }, attributes: { "class": "textalignright" } },
        { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], },
    ];

    $scope.IninitalBudgetApprovalGridOptions.autoBind = true;
    $scope.IninitalBudgetApprovalGridOptions.editable = { mode: 'inline', };//for inline editing

    function insertUpdDelAutoBudgetApproval(opt, options, initialbudgetapproval) {
        debugger
        var InitialBudgetAmout = parseInt(options.data.FEE_AMOUNT) + parseInt(options.data.EXPENSE_AMOUNT);

        var res = checkIfDuplicate($("#LawFirmTypes").data("kendoDropDownList").value() || 0, $("#LobDescCombo").data("kendoDropDownList").value() || "All", $("#DivisionName").data("kendoDropDownList").value() || 0,
            options.data.MATTER_ID || 0, options.data.INITIAL_BUDGET_APPROVAL_ID || 0, InitialBudgetAmout || 0);

        if (!res) {
            $.ajax({
                url: InsertUpdateDeleteAutobudgetapprovalAPI,
                data: {
                    envId: Env,
                    operation: opt,
                    companyId: $("#LawFirmTypes").data("kendoDropDownList").value() || 0,
                    lobCd: $("#LobDescCombo").data("kendoDropDownList").value() || '',
                    divisionId: $("#DivisionName").data("kendoDropDownList").value() || 0,
                    matterId: options.data.MATTER_ID || 0,
                    INITIALBUDGETAMT: InitialBudgetAmout,
                    FEEAMT: options.data.FEE_AMOUNT,
                    EXPENSEAMT: options.data.EXPENSE_AMOUNT,
                    lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId,
                    initialbudgetapprovalid: initialbudgetapproval
                },

                async: false,
                cache: false,
                success: function (result) {
                    debugger
                    if (result == "0") {
                        showLssNotification('Legal Solutions Suite', $scope.Labels.AIBA_MatIdNotExists, 'danger');
                    }
                    else if (result == "3") {
                        debugger
                        showLssNotification('Legal Solutions Suite', $scope.Labels.AIBA_NoBudgetformatter, 'danger');
                    }
                     else if (result == "1") {
                         showLssNotification('Legal Solutions Suite', "Data Save Successfully", 'Info');
                        var grid = $("#IninitalBudgetApprovalGrid").data("kendoGrid");
                        grid.dataSource.read();
                    }
                },
                error: function (result) {

                }
            });
        }
        else {
            showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.AIBA_DataAlreadyExists, 'danger');

        }
    }

    $scope.IninitalBudgetApprovalGridOptions.edit = function (e) {

        preventAction = true;
    }
    // Delete a row
    $scope.IninitalBudgetApprovalGridOptions.cancel = function (e) {
        preventAction = false;
    }

    $scope.IninitalBudgetApprovalGridOptions.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Automatic Ininital Budget Approval Export', 'IninitalBudgetApprovalGrid');
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        debugger
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: "Are you sure you want to delete",
            title: "delete",
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        $.ajax({
                            url: InsertUpdateDeleteAutobudgetapprovalAPI,
                            data: {
                                envId: Env,
                                operation: 'D',
                                companyId: 0,
                                lobCd: '',
                                divisionId: 0,
                                matterId: 0,
                                INITIALBUDGETAMT: 0,
                                FEEAMT: 0,
                                EXPENSEAMT: 0,
                                lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId,
                                initialbudgetapprovalid: dataItem.INITIAL_BUDGET_APPROVAL_ID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                debugger
                                if (result != "true" && result != "false") {
                                    console.log(result);
                                }
                                var grid = $("#IninitalBudgetApprovalGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () {

                    }
                }
            }
        });
    }

    function DivisionDropDownEditor(container, options) {
        var DivID = options.model.DIVISION_ID;
        $('<input id="DivisionName" name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "Division",
                dataValueField: "DivisionID",
                cache: false,
                dataSource: {
                    transport: {
                        read: {
                            url: getCommanDivisionAPI,
                            data: {
                                iEnvID: Env
                            }
                        }
                    },
                    requestEnd: function (e) {
                        e.response.unshift({
                            Division: "All", DivisionID: 0
                        });
                    }
                },
                dataBound: function (e) {
                    $('#DivisionName').data('kendoDropDownList').value(DivID);
                    if (this.select() === -1) { //check whether any item is selected
                        this.select(0);
                    }
                }
            });

    }

    function LawFirmTypeDropDownEditor(container, options) {
        debugger
        var lfVal = options.model.FIRM_ID;

        $('<input id="LawFirmTypes" name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "LawFirm",
                dataValueField: "LawFirmID",
                cache: false,
                dataSource: {
                    transport: {
                        read: {
                            url: GetActiveLawFirmsAPI,
                            data: {
                                iEnvID: Env
                            }
                        }
                    },
                    requestEnd: function (e) {
                        e.response.unshift({
                            LawFirm: "All", LawFirmID: 0
                        });
                    }
                },

                dataBound: function (e) {
                    debugger
                    $('#LawFirmTypes').data('kendoDropDownList').value(lfVal);
                    if (this.select() === -1) { //check whether any item is selected
                        this.select(0);
                    }
                }
            });
    }


    function isInt(aValue) {
        if (!Number.isInteger(Number(aValue)))
            return false;
        return true;
    }

    function lobDescEditor(container, options) {
        var previousLobCd = (options.model.LINE_OF_BUSINESS_CD == "All" && options.model.LINE_OF_BUSINESS_DESC == "All") ? '' : options.model.LINE_OF_BUSINESS_CD;

        $('<input id="LobDescCombo" name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "LINE_OF_BUSINESS_CD_DESC",
                dataValueField: "LobCd",
                cache: false,
                dataSource: {
                    transport: {
                        read: {
                            url: getLobCdsAPI
                        }
                    },
                    requestEnd: function (e) {
                        e.response.unshift({
                            LINE_OF_BUSINESS_CD_DESC: "All", LobCd: ''
                        });
                    }
                },
                dataBound: function (e) {
                    $('#LobDescCombo').data('kendoDropDownList').value(previousLobCd);
                    if (this.select() === -1) { //check whether any item is selected
                        this.select(0);
                    }
                }
            });
    }

    function checkIfDuplicate(lFirm, lobCd, Divn, matId, initialbudgetapprovalid) {
        var resultData;
        var boolRes = false;
        $.ajax({
            url: GetAutomaticInitialBudgetApprovalAPI,
            dataType: "json",
            data: {
                envId: Env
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

        angular.forEach(resultData, function (value, key) {
            if (value.FIRM_ID == lFirm && value.LINE_OF_BUSINESS_CD.toUpperCase() == lobCd.toUpperCase() && value.DIVISION_ID == Divn
                && value.MATTER_ID == matId && value.INITIAL_BUDGET_APPROVAL_ID != initialbudgetapprovalid) {
                boolRes = true;
            }
        });
        return boolRes;
    }

}]);