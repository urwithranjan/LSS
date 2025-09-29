lssMvcApp.controllerProvider.register("SupportData_GridTwoColumnsCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridTwoColumns_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridTwoColumns'));

    $scope.gridTwoColumnsDataSource = new kendo.data.DataSource({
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
                    Des: { nullable: true }
                }
            }
        },
        pageSize: $scope.gridTwoColumns_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridTwoColumns_Options.dataSource = $scope.gridTwoColumnsDataSource;
    $scope.gridTwoColumns_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridTwoColumns_Options.autoBind = false;
    $scope.gridTwoColumns_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridTwoColumns_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
    }
    $scope.gridTwoColumns_Options.cancel = function (e) { preventAction = false; }
    $scope.gridTwoColumns_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridTwoColumns');
        if ($scope.SelectedTable === "ALLOWED_FILE_EXTENSIONS") {
            $scope.Labels.Code = "Type Code";
            $scope.Labels.Description = "File Extensions";
        }
        else {
            $scope.Labels.Code = "Code";
            $scope.Labels.Description = "Description";
        }
    }

    $scope.gridTwoColumns_Options.columns = [
       { field: "Code", title: $scope.Labels.Code, editor: CodeEditor },
       { field: "Des", title: $scope.Labels.Description },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridTwoColumns').data("kendoGrid");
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
        if (dataItem.Des === null) dataItem.Des = '';
        if (alterFlag === "I") {
            if ($scope.SelectedTable === "ALLOWED_FILE_EXTENSIONS")
                sData = "##" + dataItem.Code + "##" + dataItem.Des;
            else if ($scope.SelectedTable === "NOTICE_LETTER_COMMENTS") {
                sData = "-1####" + dataItem.Des + "##NL";
            }
            else
                sData = dataItem.Code + "##" + dataItem.Des;
        }
        else if (alterFlag === "U") {
            if ($scope.SelectedTable === "ALLOWED_FILE_EXTENSIONS")
                sData = dataItem.Id + "##" + dataItem.Code + "##" + dataItem.Des;
            else if ($scope.SelectedTable === "NOTICE_LETTER_COMMENTS") {
                sData = dataItem.Id + "##" + dataItem.Code + '##' + dataItem.Des + "##NL";
            }
            else
                sData = dataItem.Code + "##" + dataItem.Des;
        }
        else if (alterFlag === "D") {
            if ($scope.SelectedTable === "ALLOWED_FILE_EXTENSIONS")
                sData = dataItem.Id + "##" + dataItem.Code + "##" + dataItem.Des;
            else
                sData = dataItem.Code + "##" + dataItem.Des;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    //--------------- END - edit templates ----------------------
}]);