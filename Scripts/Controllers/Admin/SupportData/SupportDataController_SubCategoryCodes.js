lssMvcApp.controllerProvider.register("SupportData_SubCategoryCodesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridSubCategoryCodes_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridSubCategoryCodes_DataSource = new kendo.data.DataSource({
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
                        url: getSubCategoryDataAPI,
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
                id: "CategoryCode",
                fields: {
                    CategoryCode: { hidden: false },
                    Code: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    Description: { hidden: false },
                    Status: {
                        defaultValue: {
                            text: "Active", value: "A"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridSubCategoryCodes_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridSubCategoryCodes_Options.dataSource = $scope.gridSubCategoryCodes_DataSource;
    $scope.gridSubCategoryCodes_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridSubCategoryCodes_Options.autoBind = false;
    $scope.gridSubCategoryCodes_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridSubCategoryCodes_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
        else {
            var ddCategoryCode = $("#ddCategoryCode").data("kendoDropDownList");
            ddCategoryCode.value(e.model.CategoryCode);
            ddCategoryCode.trigger("change");
        }
    }
    $scope.gridSubCategoryCodes_Options.cancel = function (e) { preventAction = false; }
    $scope.gridSubCategoryCodes_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }
    $scope.gridSubCategoryCodes_Options.columns = [
       { field: "CategoryCode", title: $scope.Labels.CategoryCode, editor: CategoryCodeEditor },
       { field: "Code", title: $scope.Labels.SubCategoryCode, editor: CodeEditor },
       { field: "Description", title: $scope.Labels.Description },
       { field: "Status", title: $scope.Labels.Status, editor: statusEditor },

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
        var statusCode = '';
        var ddCatCode = '';

        if (alterFlag !== "D") {
            if ($("#ddStatusList").data("kendoDropDownList") !== null)
                statusCode = $("#ddStatusList").data("kendoDropDownList").value();

            if ($("#ddCategoryCode").data("kendoDropDownList") !== null)
                ddCatCode = $("#ddCategoryCode").data("kendoDropDownList").value();
        }
        if (alterFlag === "I")
            sData = dataItem.Code + "##" + dataItem.Description + "##" + ddCatCode + "##" + statusCode;
        else if (alterFlag === "U")
            sData = dataItem.Code + "##" + dataItem.Description + "##" + ddCatCode + "##" + statusCode;
        else if (alterFlag === "D")
            sData = dataItem.Code + "##" + dataItem.Description + "##" + dataItem.CategoryCode + "##" + statusCode;

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.StatusList = [{ text: "Active", value: "A" },
                { text: "Inactive", value: "I" }]

    $scope.CategoryCodeList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getCategoryDataAPI,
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

    function statusEditor(container, options) {
        var valueToSelect = options.model.Status;
        $('<input id="ddStatusList" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.StatusList,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddStatusList').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    function CategoryCodeEditor(container, options) {
        var valueToSelect = options.model.CategoryCode;
        $('<input id="ddCategoryCode" required name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "CATEGORY_CD",
                            dataValueField: "CATEGORY_CD",
                            dataSource: $scope.CategoryCodeList,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddCategoryCode').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.CATEGORY_CD === valueToSelect;
                                    });
                                });
                            }
                        });
    }

    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    //--------------- END - edit templates ----------------------

}]);