angular.module("lssMvcApp", [])
lssMvcApp.controllerProvider.register("MatterBudgetDetailsCtrl", ['$scope', '$http', '$timeout', 'commonLssService', '$route', '$templateCache', '$filter', function ($scope, $http, $timeout, commonLssService, $route, $templateCache, $filter) {
    updateTokens();
    $scope.ScrollBeforePopMsgX = 0;
    $scope.ScrollBeforePopMsgY = 0;
    commonLssService.setTitle("Budget");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmBudget) != 'undefined')
            confirmLeavePage(event, $scope.frmBudget.$dirty, commonLssService.getTarget())
    });
    //Local storage Variable
    var Env = localStorageService.get("userProfileData").EnvId;
    var MatterId = localStorageService.get("SelectedMatterId");
    $scope.SelMatterId = localStorageService.get("SelectedMatterId");
    var CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.BudgetDetailsData = [];
    var BudgetData; //variable for storing budget data on page load after ajax call(Fee/Expense and total amount)
    var BudgetInvoiceData; //variable for storing budget Invoice data on page load after ajax call(Fee/Expense and total amount)
    $scope.hideLoading = true;
    $scope.BudgetShow = true; //Variable to show different screens based on budget required indicator
    $scope.BudgetHide = false;
    $scope.BudgetLabelShow = true;
    $scope.MatterHasCompanyBudget = false;
    $scope.ShowUploadDocument = false;
    $scope.DisplayWarning = false;
    var Staffing = "";
    if (CompanyTypeCode === 'L') {
        $scope.BudgetLabelShow = false;
    }

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.lblCommon = localStorageService.get("commonLabels");

    if ($(".vwpanel-header") !== undefined && $(".vwpanel-header") !== null) {
        if ($(".vwpanel-header").find(".InvBudMTitle") !== undefined && $(".vwpanel-header").find(".InvBudMTitle") !== null
            && $(".vwpanel-header").find(".InvBudMTitle").length === 0) {
            $(".vwpanel-header").append("<div class='InvBudMTitle'><span>" + $scope.Labels.BudgetHeader + "</span></div>");
        }
    }

    $(".vwpanel-close").click(function () {
        if ($(".vwpanel-header") !== undefined && $(".vwpanel-header") !== null) {
            if ($(".vwpanel-header").find(".InvBudMTitle") !== undefined && $(".vwpanel-header").find(".InvBudMTitle") !== null) {
                $(".vwpanel-header").find(".InvBudMTitle").remove();
            }
        }

        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    });

    onload();

    function onload() {
        $.ajax({
            url: companyBudgetOnlyExists,
            data: {
                envId: Env,
                matterId: MatterId
            },
            dataType: "json",
            async: true,
            success: function (result) {
                $scope.MatterHasCompanyBudget = result;
            }
        });
        $.ajax({
            url: getbudgetinvoicetotalAPI,
            data: {
                iEnvId: Env,
                iMatterId: MatterId
            },
            dataType: "json",
            async: true,
            success: function (result) {
                BudgetInvoiceData = result;
                $.ajax({
                    url: getbudgetdataAPI,
                    data: {
                        iEnvId: Env,
                        MatterId: MatterId,
                        sCompanyType: CompanyTypeCode
                    },
                    dataType: "json",
                    async: true,
                    success: function (result) {
                        BudgetData = result;

                        $scope.Fees = BudgetData.Fees;
                        $scope.Expense = BudgetData.Expense;
                        $scope.Total = BudgetData.TotalAmount;
                        $scope.FinalizedFees = BudgetInvoiceData.FinalizedFees;
                        $scope.FinalizedExpense = BudgetInvoiceData.FinalizedExpense;
                        $scope.FinalizedTotal = BudgetInvoiceData.FinalizedTotal;
                        $scope.RemainingBudgetFees = BudgetInvoiceData.RemainingBudgetFees;
                        $scope.RemainingBudgetExpense = BudgetInvoiceData.RemainingBudgetExpense;
                        $scope.RemainingBudgetTotal = BudgetInvoiceData.RemainingBudgetTotal;
                        $scope.SubmittedFees = BudgetInvoiceData.SubmittedFees;
                        $scope.SubmittedExpense = BudgetInvoiceData.SubmittedExpense;
                        $scope.SubmittedTotal = BudgetInvoiceData.SubmittedTotal;
                        $scope.BudgetInd = BudgetInvoiceData.BudgetInd;
                        $scope.SubmissionStatus = BudgetInvoiceData.SubmissionStatus;
                        $scope.SubmittedDate = BudgetInvoiceData.SubmittedAdte;
                        $scope.VersionNumber = BudgetInvoiceData.VersionNumber;
                        $scope.BudgetInd = BudgetInvoiceData.BudgetInd;
                        $scope.StaffInd = BudgetInvoiceData.BudgetStaffInd;
                        $scope.IcarInd = BudgetInvoiceData.ICARInd;
                        $scope.BudgetStaffReviewStatus = BudgetInvoiceData.BudgetStaffReviewStatus;
                        Staffing = $scope.StaffInd;
                        version = parseInt($scope.VersionNumber);
                        status = $scope.SubmissionStatus;

                        $scope.BudgetDetailsData.push({
                            MatterId: BudgetData.BandId,
                            BudgetHeadLabel: 'Fees',
                            BudgetFeeAmt: BudgetData.Fees,
                            BudgetFinalizedFeeAmt: BudgetInvoiceData.FinalizedFees,
                            BudgetPendingAmt: BudgetInvoiceData.SubmittedFees,
                            BudgetRemainingAmt: BudgetInvoiceData.RemainingBudgetFees,
                        });

                        $scope.BudgetDetailsData.push({
                            MatterId: BudgetData.BandId,
                            BudgetHeadLabel: 'Expense',
                            BudgetFeeAmt: BudgetData.Expense,
                            BudgetFinalizedFeeAmt: BudgetInvoiceData.FinalizedExpense,
                            BudgetPendingAmt: BudgetInvoiceData.SubmittedExpense,
                            BudgetRemainingAmt: BudgetInvoiceData.RemainingBudgetExpense,
                        });

                        $scope.BudgetDetailsData.push({
                            MatterId: BudgetData.BandId,
                            BudgetHeadLabel: 'Budget Total',
                            BudgetFeeAmt: BudgetData.TotalAmount,
                            BudgetFinalizedFeeAmt: BudgetInvoiceData.FinalizedTotal,
                            BudgetPendingAmt: BudgetInvoiceData.SubmittedTotal,
                            BudgetRemainingAmt: BudgetInvoiceData.RemainingBudgetTotal,
                        });
                        if (!$scope.BudgetInd) {
                            $scope.BudgetShow = false;
                            $scope.BudgetHide = true;
                        }

                        createBudgetChart();
                        loadBudgetDetailsGrid();
                        $scope.$apply();
                    }
                });
            }
        });
    }

    function loadBudgetDetailsGrid() {
        $scope.BudgetDetailsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Budget Details Grid Export', 'BudgetDetailsGrid'));

        $scope.BudgetDetailsGridOptions.dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    setTimeout(function () {
                        options.success($scope.BudgetDetailsData);
                    }, 200);
                }
            },
            pageSize: $scope.BudgetDetailsGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "MatterId",
                    fields: {
                        BudgetHeadLabel: { type: "string" },
                        BudgetFeeAmt: { type: "number" },
                        BudgetFinalizedFeeAmt: { type: "number" },
                        BudgetPendingAmt: { type: "number" },
                        BudgetRemainingAmt: { type: "number" }
                    }
                }
            }
        });

        $scope.BudgetDetailsGridOptions.filterable = false;
        $scope.BudgetDetailsGridOptions.groupable = false;
        $scope.BudgetDetailsGridOptions.columns = [
            { field: "BudgetHeadLabel", title: ' ', width: 130 },
            { field: "BudgetFeeAmt", format: "{0:c2}", title: $scope.Labels.gridBudgetAmount, width: 130 }, //LSS-12575
            { field: "BudgetPendingAmt", format: "{0:c2}", title: $scope.Labels.gridPendingAmount, width: 130 }, //LSS-12575
            { field: "BudgetFinalizedFeeAmt", format: "{0:c2}", title: $scope.Labels.gridFinalizedAmount, width: 130 }, //LSS-12575
            { field: "BudgetRemainingAmt", format: "{0:c2}", title: $scope.Labels.gridRemainingAmount, width: 130 }, //LSS-12575
        ];
    }

    function createBudgetChart() {
        var limit = parseInt($scope.Total) + 50;
        $("#BudgetChart").kendoChart({
            legend: {
                visible: true,
                position: 'bottom'
            },
            seriesDefaults: {
                type: "bar"
            },
            series: [{
                name: $scope.Labels.lblFee,
                data: [
                    {
                        value: $scope.Fees,
                        tooltip: $scope.Fees,
                        color: '#7092BE'
                    }, {
                        value: $scope.FinalizedFees,
                        tooltip: $scope.FinalizedFees,
                        color: '#7092BE'
                    }, {
                        value: $scope.SubmittedFees,
                        tooltip: $scope.SubmittedFees,
                        color: '#7092BE'
                    }, {
                        value: Math.abs($scope.RemainingBudgetFees),
                        tooltip: $scope.RemainingBudgetFees,
                        color: $scope.RemainingBudgetFees >= 0 ? '#7092BE' : '#FF0000'
                    }, {
                        value: 0,
                        tooltip: 0,
                        color: '#7092BE'
                    }
                ],
                color: '#7092BE'
            }, {
                name: $scope.Labels.lblExp,
                data: [
                    {
                        value: $scope.Expense,
                        tooltip: $scope.Expense,
                        color: '#A349A4'
                    }, {
                        value: $scope.FinalizedExpense,
                        tooltip: $scope.FinalizedExpense,
                        color: '#7092BE'
                    }, {
                        value: $scope.SubmittedExpense,
                        tooltip: $scope.SubmittedExpense,
                        color: '#A349A4'
                    }, {
                        value: Math.abs($scope.RemainingBudgetExpense),
                        tooltip: $scope.RemainingBudgetExpense,
                        color: $scope.RemainingBudgetExpense >= 0 ? '#A349A4' : '#FF0000'
                    }
                ],
                color: '#A349A4'
            },
            {
                name: $scope.Labels.lblTotal,
                data: [
                    {
                        value: $scope.Total,
                        tooltip: $scope.Total,
                        color: '#22B14C'
                    }, {
                        value: $scope.FinalizedTotal,
                        tooltip: $scope.FinalizedTotal,
                        color: '#7092BE'
                    }, {
                        value: $scope.SubmittedTotal,
                        tooltip: $scope.SubmittedTotal,
                        color: '#22B14C'
                    }, {
                        value: Math.abs($scope.RemainingBudgetTotal),
                        tooltip: $scope.RemainingBudgetTotal,
                        color: $scope.RemainingBudgetTotal >= 0 ? '#22B14C' : '#FF0000'
                    }
                ],
                color: '#22B14C'
            }],
            valueAxis: {
                max: limit,

                line: {
                    visible: true
                },
                minorGridLines: {
                    visible: true
                },
                labels: {
                    rotation: "auto"
                }
            },
            categoryAxis: {
                categories: ["Budget Total", "Finalized Amount", "Pending Amount", "Remaining Budget"],
                majorGridLines: {
                    visible: false
                }
            },
            tooltip: {
                visible: true,
                template: "#= series.name #: #= dataItem.tooltip #"
            }
        });
    }

    //Kendo Tree Data source for budget
    var GriddataSource = new kendo.data.TreeListDataSource({
        transport: {
            read: {
                url: BudgetSubmittedDetail,
                dataType: "json"
            },
            parameterMap: function (options, operation) {
                if (operation === "read") {
                    return {
                        envId: Env,
                        matterId: MatterId,
                        companyType: CompanyTypeCode
                    }
                }
            }
        },
        requestEnd: function (e) {
            $scope.hideLoading = false;
        },
        schema: {
            model: {
                id: "id",
                parentId: "parentId",
                fields: {
                    id: {
                    },
                    parentId: {
                        nullable: true
                    }
                }
            }
        }
    });

    //Kendo Tree
    $("#treelist").kendoTreeList({
        dataSource: GriddataSource,
        height: 500,
        // change: onChange,
        resizable: true,
        dataBound: listdatabound,
        selectable: "cell",
        columns: childGridCoulmns(Staffing)
    });

    function childGridCoulmns(key) {
        var columns = [];
        if (key) {
            columns[0] = {
                title: " ",
                template: $("#CdDesctemplate").html(),
                width: "42%"
            };
            columns[1] = {
                template: $("#Amounttemplate").html(),
                title: $scope.Labels.gridBudgetAmount,
                style: "white-space: normal",
                width: "11%"
            };
            columns[2] = {
                template: $("#PaidAmountTemplate").html(),
                title: $scope.Labels.gridPendingAmount,
                style: "white-space: normal",
                width: "11%"
            };
            columns[3] = {
                template: $("#AmountSpendtemplate").html(),
                title: $scope.Labels.gridFinalizedAmount,
                style: "white-space: normal",
                width: "12%"
            };
            columns[4] = {
                template: $("#RemainingAmounttemplate").html(),
                title: $scope.Labels.gridRemainingAmount,
                style: "white-space: normal",
                width: "12%"
            };
        }
        else {
            columns[0] = {
                title: " ",
                template: $("#CdDesctemplate").html(),
                width: "42%"
            };
            columns[1] = {
                template: $("#Amounttemplate").html(),
                title: $scope.Labels.gridBudgetAmount,
                style: "white-space: normal",
                width: "11%"
            };
            columns[2] = {
                template: $("#PaidAmountTemplate").html(),
                title: $scope.Labels.gridPendingAmount,
                style: "white-space: normal",
                width: "11%"
            };
            columns[3] = {
                template: $("#AmountSpendtemplate").html(),
                title: $scope.Labels.gridFinalizedAmount,
                style: "white-space: normal",
                width: "12%"
            };
            columns[4] = {
                template: $("#RemainingAmounttemplate").html(),
                title: $scope.Labels.gridRemainingAmount,
                style: "white-space: normal",
                width: "12%"
            };
        }
        return columns;
    };

    function listdatabound(kendoEvent) {
        var grid = kendoEvent.sender;
        var status = $scope.SubmissionStatus;
        gridRows = grid._contentTree.children.length;
        var treelist = $("#treelist").data("kendoTreeList");
        row = treelist.content.find("tr:visible").eq(0);
        treelist.expand(row);
        length = kendoEvent.sender.dataSource._data.length;
        data = kendoEvent.sender.dataSource._data;
        for (var i = 0; i < length; i++) {
            var Descrip = data[i].Descrip;
            var parntId = data[i].parentId;
            var LevelId = data[i].LevelId;
            var codeX = data[i].Cd.charAt(0);

            // Start: Used to store all Id with Status Pending for global budget update from div side.
            if (data[i].Status == "Pending" && CompanyTypeCode === 'D') {
                globalUpdateId.push(data[i].id)
            }
            // End: Used to store all Id with Status Pending for global budget update from div side.

            if (parntId === null) {
                parentId = data[i].id;
            }
            else if (Descrip === "Fees" && LevelId === "FeeExp") {
                parentIdFee = data[i].id;
                var row = treelist.content.find("tr[data-uid=" + data[i].uid + "]");
                if (row) {
                    treelist.expand(row);
                }
            }
            else if (Descrip === "Expenses" && LevelId === "FeeExp") {
                parentIdExp = data[i].id;
                var row = treelist.content.find("tr[data-uid=" + data[i].uid + "]");
                if (row) {
                    treelist.expand(row);
                }
            }
        }
    }

    $scope.Export = function () {
        $http({
            method: 'GET',
            cache: false,
            url: BudgetPrint,
            params: {
                envId: Env,
                matterId: MatterId,
            }
        }).success(function (data) {
            localStorageService.add("BudgetPrint", data);
        }).error(function (data) {
            localStorageService.remove("BudgetPrint");
        });

        setTimeout(function () {
            var data = localStorageService.get("BudgetPrint");
            $scope.ExcelData = [];
            var phaselength = data.phase.length;
            var tasklength = data.task.length;
            var taskdetaillength = data['task-details'].length;
            data.matter[0].Cd = '';
            $scope.ExcelData.push(data.matter[0]);
            for (var i = 0; i <= 1; i++) {
                data.fee[i].Cd = ".          ";
                $scope.ExcelData.push(data.fee[i]);

                for (var j = 0; j < phaselength; j++) {

                    if (data.phase[j].RATE == null) {
                        data.phase[j].RATE = '0';
                    }
                    if (data.phase[j].PendingAount == null) {
                        data.phase[j].PendingAount = '0';
                    }
                    if (data.fee[i].Row_Id == data.phase[j].Band_Id) {
                        data.phase[j].Cd = ".               " + data.phase[j].Cd;
                        $scope.ExcelData.push(data.phase[j]);

                        for (var k = 0; k < tasklength; k++) {
                            if (data.task[k].RATE == null) {
                                data.task[k].RATE = '0';
                            }
                            if (data.task[k].PendingAount == null) {
                                data.task[k].PendingAount = '0';
                            }
                            if (data.phase[j].Row_Id == data.task[k].Band_Id) {
                                data.task[k].Cd = ".                         " + data.task[k].Cd;
                                $scope.ExcelData.push(data.task[k]);

                                for (var l = 0; l < taskdetaillength; l++) {
                                    if (data.task[k].Row_Id === data['task-details'][l].Band_Id) {
                                        data['task-details'][l].Cd = ".                                        " + data['task-details'][l].Cd;
                                        $scope.ExcelData.push(data['task-details'][l]);
                                    }

                                }
                            }
                        }
                    }
                }
            }

            data = $scope.ExcelData;
            var rows = [{
                cells: [
                    {
                        value: "Description", bold: true,
                    },
                    {
                        value: "Budget Amount", bold: true,
                    },
                    {
                        value: "Pending Amount", bold: true,
                    },
                    {
                        value: "Finalized Amount", bold: true,
                    },
                    {
                        value: "Remaining Amount", bold: true,
                    }
                ]
            }];
            for (var i = 0; i < data.length; i++) {

                if (data[i].RATE === "0") {
                    data[i].RATE = parseInt(data[i].RATE);
                }
                if (data[i].PendingAount === "0") {
                    data[i].PendingAount = parseInt(data[i].PendingAount);
                }
                rows.push({
                    cells: [
                        {
                            value: data[i].Cd + "  " + data[i].Descrip
                        },
                        {
                            value: data[i].Amount
                        },
                        {
                            value: data[i].PendingAount
                        },
                        {
                            value: data[i].RATE
                        },
                        {
                            value: (data[i].Amount - (data[i].RATE + data[i].PendingAount))
                        }
                    ]
                })
            }
            var workbook = new kendo.ooxml.Workbook({
                sheets: [
                    {
                        columns: [
                            {
                                autoWidth: true, textAlign: "right"
                            },
                            {
                                width: 150, textAlign: "right"
                            },
                            {
                                width: 150, textAlign: "right"
                            },
                            {
                                width: 150, textAlign: "right"
                            },
                            {
                                width: 150, textAlign: "right"
                            }
                        ],
                        rows: rows
                    }
                ]
            });

            kendo.saveAs({ dataURI: workbook.toDataURL(), fileName: "LSS Export Tree List_" + MatterId + ".xlsx" });
        }, 2000);
    }

}]);