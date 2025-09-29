lssMvcApp.controllerProvider.register("SupportData_CatCodesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridCATEGORY_CODES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.CatCodeGridDataSource = new kendo.data.DataSource({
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
                        url: getCategoryDataAPI,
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
                id: "CATEGORY_CD",
                fields: {
                    CATEGORY_CD: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    CATEGORY_DESC: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    DIRECTORY_OR_ADMIN_CD: {
                        defaultValue: {
                            text: "D", value: "D"
                        }
                    },
                    STATUS_CD: {
                        defaultValue: {
                            text: "A", value: "A"
                        }
                    },
                    COMPANY_TYPE_CD: {
                        defaultValue: {
                            text: "D", value: "D"
                        }
                    },
                    MATTER_DIRECTORY_CD: {
                        defaultValue: {
                            text: "H", value: "H"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridCATEGORY_CODES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridCATEGORY_CODES_Options.dataSource = $scope.CatCodeGridDataSource;
    $scope.gridCATEGORY_CODES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridCATEGORY_CODES_Options.autoBind = false;
    $scope.gridCATEGORY_CODES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridCATEGORY_CODES_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
    }
    $scope.gridCATEGORY_CODES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridCATEGORY_CODES_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }
    $scope.gridCATEGORY_CODES_Options.columns = [
       { field: "CATEGORY_CD", title: $scope.Labels.CatCode, editor: CodeEditor },
       { field: "CATEGORY_DESC", title: $scope.Labels.CatDesc },
       { field: "DIRECTORY_OR_ADMIN_CD", title: $scope.Labels.DirAdminCode, editor: DirAdminCodeEditor },
       { field: "STATUS_CD", title: $scope.Labels.StatusCode, editor: StatusCodeEditor },
       { field: "COMPANY_TYPE_CD", title: $scope.Labels.CompanyTypeCode, editor: CompanyTypeCodeEditor },
       { field: "MATTER_DIRECTORY_CD", title: $scope.Labels.MatterDirCode, editor: MatterDirCode },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.CATEGORY_CD;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I")
            sData = dataItem.CATEGORY_CD + "##" + dataItem.CATEGORY_DESC + "##" + dataItem.DIRECTORY_OR_ADMIN_CD.value + "##" + dataItem.STATUS_CD.value + "##" + dataItem.COMPANY_TYPE_CD.value + "##" + dataItem.MATTER_DIRECTORY_CD.value;
        else if (alterFlag === "U")
            sData = dataItem.CATEGORY_CD + "##" + dataItem.CATEGORY_DESC + "##" + dataItem.DIRECTORY_OR_ADMIN_CD + "##" + dataItem.STATUS_CD + "##" + dataItem.COMPANY_TYPE_CD + "##" + dataItem.MATTER_DIRECTORY_CD;
        else if (alterFlag === "D")
            sData = dataItem.CATEGORY_CD + "##########";
        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.DirAdminCode = [{ text: "D", value: "D" },
                { text: "A", value: "A" }]

    $scope.StatusCode = [{ text: "A", value: "A" },
            { text: "I", value: "I" }]

    $scope.CompanyTypeCode = [{ text: "D", value: "D" },
        { text: "L", value: "L" }]

    $scope.MatterDirCode = [{ text: "H", value: "H" },
    { text: "V", value: "V" }]



    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function DirAdminCodeEditor(container, options) {
        var valueToSelect = options.model.DIRECTORY_OR_ADMIN_CD;
        $('<input id="ddDirAdminCode" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.DirAdminCode,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddDirAdminCode').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
        //container.css("overflow", "visible");
        //container.closest(".k-grid-content").css("overflow", "visible");
    }

    function StatusCodeEditor(container, options) {
        var valueToSelect = options.model.STATUS_CD;
        $('<input id="ddStatusCode" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.StatusCode,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    function CompanyTypeCodeEditor(container, options) {
        var valueToSelect = options.model.COMPANY_TYPE_CD;
        $('<input id="ddCompTypeCode" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.CompanyTypeCode,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddCompTypeCode').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    function MatterDirCode(container, options) {
        var valueToSelect = options.model.MATTER_DIRECTORY_CD;
        $('<input id="ddMatterDirCode" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.MatterDirCode,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddMatterDirCode').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }
    //--------------- END - edit templates ----------------------

}]);