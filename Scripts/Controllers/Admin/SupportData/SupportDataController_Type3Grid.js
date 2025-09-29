lssMvcApp.controllerProvider.register("SupportData_GridThreeColumnsCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();
   
    commonLssService.setTitle("Support Data");

    var preventAction = false;

    $scope.OldCode = "";

    $scope.gridThreeColumns_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridThreeColumns'));

    $scope.gridThreeColumnsDataSource = new kendo.data.DataSource({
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
                        url: getThreeColumnsDataAPI,
                        data: {
                            strTableName: selectedTable
                        },
                        dataType: "json",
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
                    Code: { nullable: false },
                    Des: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    Type1: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridThreeColumns_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridThreeColumns_Options.dataSource = $scope.gridThreeColumnsDataSource;
    $scope.gridThreeColumns_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridThreeColumns_Options.autoBind = false;
    $scope.gridThreeColumns_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridThreeColumns_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
        if (e.model.isNew() == true && $scope.SelectedTable === 'NOTICE_LETTER_COMMENTS') {
            $("#code").prop("disabled", true);
        }
        if (e.model.isNew() != true && $scope.SelectedTable === 'JURISDICTION_CODES') {
            $("#code").prop("disabled", false);
            $scope.OldCode = e.model.Type1;
        }
    }
    $scope.gridThreeColumns_Options.cancel = function (e) { preventAction = false; }
    $scope.gridThreeColumns_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridThreeColumns');
        if ($scope.SelectedTable === "COVERAGE_CODES")
            $scope.Labels.Type="Line of Business";
    else
        $scope.Labels.Type="Type";
      
    }

    $scope.gridThreeColumns_Options.columns = [
       { field: "Code", title: $scope.Labels.Code, editor: CodeEditor, attributes: { "class": "textalignright" } },
       { field: "Des", title: $scope.Labels.Description },
       { field: "Type1", title: $scope.Labels.Type },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridThreeColumns').data("kendoGrid");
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
        if (alterFlag === "I") {
            sData = "-1##" + dataItem.Code + "##" + dataItem.Des + '##' + dataItem.Type1;
        }
        else if (alterFlag === "U") {
            if ($scope.SelectedTable === "JURISDICTION_CODES")
                sData = dataItem.Id + "##" + dataItem.Code + '##' + dataItem.Des + '##' + dataItem.Type1 + '##' + $scope.OldCode;
            else
            sData = dataItem.Id + "##" + dataItem.Code + '##' + dataItem.Des + '##' + dataItem.Type1;
        }
        else if (alterFlag === "D") {
            sData = dataItem.Id + "##" + dataItem.Code + '##' + dataItem.Des + '##' + dataItem.Type1;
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