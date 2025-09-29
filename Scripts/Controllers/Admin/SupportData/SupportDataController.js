lssMvcApp.controllerProvider.register("SupportDataCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmSupportData) != 'undefined')
            confirmLeavePage(event, $scope.frmSupportData.$dirty, commonLssService.getTarget())
    });
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.SupportDataTables = null;
    $scope.showGridArea = false;
    $scope.SelectedTable = '';
    $scope.SelectedTableType = '';
    SetFocus('cmbSupportDataTables', 500, 2);

    $scope.SupportTablesDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getSupportTableNamesAPI,
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            $scope.SupportDataTables = result;
                            options.success(result);
                            $('#cmbSupportDataTables').data("kendoComboBox").list.width("auto");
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

    function ShowOrHideGrid(selectedTable, selTableType) {
        $('.gridDiv').hide(); //hide all grids first and show only the grid related to the selected table.
        var gridName = 'grid' + selectedTable;

        if (selTableType === 1 || selTableType === 2) {
            if (selectedTable === "ABR_VARIABLES")
                ShowGrid('gridABR_VARIABLES');
            else if (selectedTable === "BUDGET_TYPES")
                ShowGrid('gridOneColumn')
            else
                ShowGrid('gridTwoColumns')
        }
        else if (selTableType === 3) {
            if (selectedTable === "NOTES_REFERENCE_TYPE_CODES")
                ShowGrid('gridNOTES_REFERENCE_TYPE_CODES');
            else if (selectedTable === "DISPOSITION_TYPE_CODES")
                ShowGrid('gridDISPOSITION_TYPE_CODES');
            else
                ShowGrid('gridThreeColumns');
        }
        else if (selTableType === 4 && selectedTable !== "USER_GROUP_CODES") {
            ShowGrid('gridFourColumns');
        }
        else if (selTableType === 4 && selectedTable === "USER_GROUP_CODES") {
            ShowGrid('gridFiveColumns');
        }
        else if (selTableType === 5 || selTableType === 6 || selTableType === 9) {
            ShowGrid('gridDDLTemplate');
        }
        else if (selTableType === 7) {
            ShowGrid('gridABR_VALUES');
        }
        else if (selTableType === 8) {
            ShowGrid('gridNSW_VALUES');
        }
        else if (selTableType === 10) {
            if (selectedTable === "APPEAL_PHRASES") {
                ShowGrid('gridAPPEAL_PHRASES');
            } else {
                ShowGrid('gridOneColumn');
            }
        }
        else if (selTableType === 11) {
            ShowGrid('gridNOTICE_LETTER_COMMENTS');
        }
        else if (selectedTable === "PREM_LITSCAN_CASETYPE") {
            ShowGrid('gridPremLitScanCaseType');
        }
        else if (selectedTable == "X_CASETYPE") {
            ShowGrid('gridXCaseType');
        }
        else if (selectedTable === "PREM_LITSCAN_COUNTIES") {
            ShowGrid('gridPremLitScanCounty');
        }
        else if (selectedTable == "X_COUNTIES") {
            ShowGrid('gridXCounty');
        }
        else if (selectedTable == "STRATEGY_DATA") {
            ShowGrid('gridStrategy');
        }
        else if (selectedTable == "CATASTROPHE_CODES") {
            ShowGrid('gridCatastropheCodes');
        }
        else if (selTableType === 0) {
            ShowGrid(gridName);
        }
    }

    function ShowGrid(gridName) {
        $('.gridDiv').each(function () {
            if ($(this).find('div').attr('id') === gridName) {
                $(this).show(); return false;
            }
        });
    }

    function PopulateGridData(selectedTable, selTableType) {
        var grid = null;
        var gridName = "#grid" + selectedTable;

        if (selTableType === 1 || selTableType === 2) {
            if (selectedTable === "ABR_VARIABLES") {
                grid = $("#gridABR_VARIABLES").data("kendoGrid");
            }
            else if (selectedTable === "BUDGET_TYPES") {
                grid = $("#gridOneColumn").data("kendoGrid");
            }
            else {
                grid = $("#gridTwoColumns").data("kendoGrid");
            }
        }
        else if (selTableType === 3) {
            if (selectedTable === "NOTES_REFERENCE_TYPE_CODES")
                grid = $("#gridNOTES_REFERENCE_TYPE_CODES").data("kendoGrid");
            else if (selectedTable === "DISPOSITION_TYPE_CODES")
                grid = $("#gridDISPOSITION_TYPE_CODES").data("kendoGrid");
            else
                grid = $("#gridThreeColumns").data("kendoGrid");
        }
        else if (selTableType === 4 && selectedTable !== "USER_GROUP_CODES") {
            grid = $("#gridFourColumns").data("kendoGrid");
        }
        else if (selTableType === 4 && selectedTable === "USER_GROUP_CODES") {
            grid = $("#gridFiveColumns").data("kendoGrid");
        }
        else if (selTableType === 5 || selTableType === 6 || selTableType === 9) {
            grid = $("#gridDDLTemplate").data("kendoGrid");
        }
        else if (selTableType === 7) {
            grid = $("#gridABR_VALUES").data("kendoGrid");
        }
        else if (selTableType === 8) {
            grid = $("#gridNSW_VALUES").data("kendoGrid");
        }
        else if (selTableType === 10) {
            if (selectedTable === "APPEAL_PHRASES") {
                grid = $("#gridAPPEAL_PHRASES").data("kendoGrid");
            } else {
                grid = $("#gridOneColumn").data("kendoGrid");
            }
        }
        else if (selTableType === 11) {
            grid = $("#gridNOTICE_LETTER_COMMENTS").data("kendoGrid");
        }
        else if (selectedTable == "PREM_LITSCAN_CASETYPE") {
            grid = $("#gridPremLitScanCaseType").data("kendoGrid");
        }
        else if (selectedTable == "X_CASETYPE") {
            grid = $("#gridXCaseType").data("kendoGrid");
        }
        else if (selectedTable == "PREM_LITSCAN_COUNTIES") {
            grid = $("#gridPremLitScanCounty").data("kendoGrid");
        }
        else if (selectedTable == "X_COUNTIES") {
            grid = $("#gridXCounty").data("kendoGrid");
        }
        else if (selectedTable == "STRATEGY_DATA") {
            grid = $("#gridStrategy").data("kendoGrid");
        }
        else if (selectedTable == "CATASTROPHE_CODES") {
            grid = $("#gridCatastropheCodes").data("kendoGrid");
        }
        else if (selTableType === 0) {
            grid = $(gridName).data("kendoGrid");
            //grid = $("#gridLOB_TO_ALIAS_MAPPING").data("kendoGrid");
        }

        grid.dataSource.read();
        ShowOrHideGrid(selectedTable, selTableType);
    }

    $scope.SupportTablesOnChange = function () {
        $scope.SelectedTable = $('#cmbSupportDataTables').data("kendoComboBox").text();
        var selTableType = -1;
        $($scope.SupportDataTables).each(function (index) {
            if ($scope.SupportDataTables[index].TableName === $scope.SelectedTable) {
                selTableType = $scope.SupportDataTables[index].Type;
                $scope.SelectedTableType = selTableType;
            }
        });
        if ($scope.SelectedTable !== '') {
            $scope.showGridArea = true;
            PopulateGridData($scope.SelectedTable, selTableType);
        }
        else {
            $scope.showGridArea = false;
        }
    }
    $scope.AlterSupportTableData = function (alterFlag, _data) {
        $.ajax({
            url: alterSupportTableDataAPI,
            data: {
                sTableName: $('#cmbSupportDataTables').data("kendoComboBox").text(),
                sFlag: alterFlag,
                sData: _data
            },
            async: false,
            cache: false,
            success: function (result) {
                if (result !== null && result !== "") {
                    if (result.indexOf("information could not be transferred") !== -1) {
                        result = result.split("|");
                        result = result[0] + "<br/> <br/>" + "\u2022" + " " + result[1] + '<br />';
                    }
                    bootbox.dialog({
                        message: result,
                        title: $scope.Labels.alertTitle,
                        buttons: {
                            Ok: {
                                label: "Ok"
                            }
                        }
                    });
                }
            },
            error: function (result) {
                // "showAPIFailureMessage" values is configured in LssConfig.js
                if (!showAPIFailureMessage) {
                    if (result !== null && result !== "" && result.responseJSON !== null) {
                        bootbox.dialog({
                            message: result.responseJSON.ExceptionMessage,
                            title: $scope.Labels.alertTitle,
                            buttons: {
                                Ok: {
                                    label: "Ok"
                                }
                            }
                        });
                    }
                }
            }
        });
    }

    $scope.gridDataDelete = function (e, deleteData, deleteMessage) {
        if (e)
            e.preventDefault();
        bootbox.dialog({
            message: ($scope.Labels.deleteConfirmationMessage + "<br /><b>" + deleteMessage + "</b>"),
            title: $scope.Labels.alertTitle,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $scope.AlterSupportTableData("D", deleteData);
                        var grid = $("#" + e.delegateTarget.id).data("kendoGrid");
                        grid.dataSource.read();
                    }
                },
                No: {
                    label: "No"
                }
            }
        });
    }
}]);
