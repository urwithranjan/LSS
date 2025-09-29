lssMvcApp.controllerProvider.register("SupportData_ABRVariableCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridABR_VARIABLES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' +  $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridABRVariable_DataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                var selectedTable = $('#cmbSupportDataTables').data("kendoComboBox").text();
                if (selectedTable !== '') {
                    $.ajax({
                        url: getSupportTableDataAPI,
                        data: {
                            strTableName: selectedTable
                        },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result !== null)
                                options.success(result);
                            else {
                                options.error(null);
                                $scope.showGridArea = false;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }

                            }
                        },
                        error: function (result) {
                            options.error(result);
                            $scope.showGridArea = false;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    });
                }
            },
            create: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("I", options);
            },
            update: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("U", options);
            }
        },
        //batch: true,
        schema: {
            model: {
                id: "Id",
                fields: {
                    Id: { hidden: true },
                    Code: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    Des: {
                        defaultValue: {
                            text: "VARCHAR", value: "VARCHAR"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridABR_VARIABLES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridABR_VARIABLES_Options.dataSource = $scope.gridABRVariable_DataSource;
    $scope.gridABR_VARIABLES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridABR_VARIABLES_Options.autoBind = false;
    $scope.gridABR_VARIABLES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridABR_VARIABLES_Options.edit = function (e) { preventAction = true; }
    $scope.gridABR_VARIABLES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridABR_VARIABLES_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }
    $scope.gridABR_VARIABLES_Options.columns =[
       { field: "Code", title: $scope.Labels.Variable_Name },
       { field: "Des", title: $scope.Labels.Variable_Type, editor: typeDropDownEditor },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var gridName = '#grid' + $scope.SelectedTable;
        var grid = $(gridName).data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Code;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I")
            sData = "-1" + "##" + dataItem.Code + "##" + dataItem.Des.value;
        else if (alterFlag === "U")
            sData = dataItem.Id + "##" + dataItem.Code + "##" + dataItem.Des;
        else if (alterFlag === "D")
            sData = dataItem.Id + "##" + dataItem.Code + "##" + "0";
        return sData;
    }

//--------------- START - edit templates ----------------------

    $scope.Type = [{ text: "VARCHAR", value: "VARCHAR" },
                { text: "DECIMAL", value: "DECIMAL" }]

    function typeDropDownEditor(container, options) {
        $('<input id="ddType" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: false,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.Type,
                            })
        //container.css("overflow", "visible");
        //container.closest(".k-grid-content").css("overflow", "visible");
    }

//--------------- END - edit templates ----------------------

}]);