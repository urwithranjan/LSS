lssMvcApp.controllerProvider.register("SupportDataController_DispositionTypeCodes", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");
    var preventAction = false;

    $scope.gridDISPOSITION_TYPE_CODES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridDISPOSITION_TYPE_CODES'));

    $scope.gridDISPOSITION_TYPE_CODESDataSource = new kendo.data.DataSource({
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
                        url: GetDispositionTypeCodesDataAPI,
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
                    Type: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridDISPOSITION_TYPE_CODES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridDISPOSITION_TYPE_CODES_Options.dataSource = $scope.gridDISPOSITION_TYPE_CODESDataSource;
    $scope.gridDISPOSITION_TYPE_CODES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridDISPOSITION_TYPE_CODES_Options.autoBind = false;
    $scope.gridDISPOSITION_TYPE_CODES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridDISPOSITION_TYPE_CODES_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
    }
    $scope.gridDISPOSITION_TYPE_CODES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridDISPOSITION_TYPE_CODES_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridDISPOSITION_TYPE_CODES');
        $scope.Labels.Type = "Type";

    }

    $scope.gridDISPOSITION_TYPE_CODES_Options.columns = [
       { field: "Code", title: $scope.Labels.Code, editor: CodeEditor, attributes: { "class": "textalignright" } },
       { field: "Des", title: $scope.Labels.Description },
       { field: "Type", title: $scope.Labels.Type },
       { field: "status", title: "Status", editor: StatusEditor },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridDISPOSITION_TYPE_CODES').data("kendoGrid");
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
        var statusCode = '';
        if (alterFlag !== "D") {
            if ($("#ddStatus").data("kendoDropDownList") !== null)
                statusCode = $("#ddStatus").data("kendoDropDownList").value();
        }
        if (alterFlag === "I") {
            sData = "-1##" + dataItem.Code + "##" + dataItem.Des + '##' + dataItem.Type + '##' + statusCode;
        }
        else if (alterFlag === "U") {
            sData = dataItem.Id + "##" + dataItem.Code + '##' + dataItem.Des + '##' + dataItem.Type + '##' + statusCode;
        }
        else if (alterFlag === "D") {
            sData = dataItem.Id + "##" + dataItem.Code + '##' + dataItem.Des + '##' + dataItem.Type + '##' + statusCode;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }
    ////--------------- START - edit templates ----------------------

    $scope.Status = [
        { text: "A", value: "A" },
        { text: "I", value: "I" }
    ];

    $scope.DispositionTypeCodeList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getDispositionTypeCodeAPI,
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            options.success(result);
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

    function StatusEditor(container, options) {
        
        var valueToSelect = options.model.status == undefined ? 'A' : options.model.status;
        $('<input id="ddStatus" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.Status,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        
                                        $('#ddStatus').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            })
    }


}]);
