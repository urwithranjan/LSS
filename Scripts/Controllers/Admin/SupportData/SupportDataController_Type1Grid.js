lssMvcApp.controllerProvider.register("SupportData_GridOneColumnCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridOneColumn_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridOneColumn'));

    $scope.gridOneColumnDataSource = new kendo.data.DataSource({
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
                        url: getOneColumnDataAPI,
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
                id: "FieldId",
                fields: {
                    RowId: { editable: false },
                    FieldId: { hidden: true },
                    Des: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridOneColumn_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridOneColumn_Options.dataSource = $scope.gridOneColumnDataSource;
    $scope.gridOneColumn_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridOneColumn_Options.autoBind = false;
    $scope.gridOneColumn_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridOneColumn_Options.edit = function (e) {
        preventAction = true;
    }
    $scope.gridOneColumn_Options.cancel = function (e) { preventAction = false; }
    $scope.gridOneColumn_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridOneColumn');
        if ($scope.SelectedTable === "LOCALES")
            $scope.Labels.Description="Culture Name";
        else
            $scope.Labels.Description = "Description";
    }
    $scope.gridOneColumn_Options.columns = [
       { field: "RowId", title: "#", attributes: { "class": "textalignright" } },
       { field: "Des", title: $scope.Labels.Description },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridOneColumn').data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Des;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I") {
            sData = "0##" + dataItem.Des;
        }
        else if (alterFlag === "U") {
            sData = dataItem.FieldId + "##" + dataItem.Des;
        }
        else if (alterFlag === "D") {
            sData = dataItem.FieldId + "##" + dataItem.Des;
        }

        return sData;
    }
}]);