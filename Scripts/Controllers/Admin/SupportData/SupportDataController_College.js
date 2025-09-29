lssMvcApp.controllerProvider.register("SupportData_CollegeCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridCOLLEGE_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridCollege_DataSource = new kendo.data.DataSource({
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
                        url: getCollegeDataAPI,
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
                id: "COLLEGE_ID",
                fields: {
                    COLLEGE_ID: { hidden: false },
                    COLLEGE_NAME: { hidden: false },
                    TYPE: {
                        defaultValue: {
                            text: "OTHER", value: "OTHER"
                        }
                    },
                    UNDER_GRAD: {
                        defaultValue: {
                            text: "OFF", value: "0"
                        }
                    },
                    GRAD: {
                        defaultValue: {
                            text: "OFF", value: "0"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridCOLLEGE_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridCOLLEGE_Options.dataSource = $scope.gridCollege_DataSource;
    $scope.gridCOLLEGE_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridCOLLEGE_Options.autoBind = false;
    $scope.gridCOLLEGE_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridCOLLEGE_Options.edit = function (e) { preventAction = true; }
    $scope.gridCOLLEGE_Options.cancel = function (e) { preventAction = false; }
    $scope.gridCOLLEGE_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridCOLLEGE_Options.columns = [
       { field: "COLLEGE_ID", title: $scope.Labels.CollegeId, editor: CollegeIdEditor, attributes: { "class": "textalignright" } },
       { field: "COLLEGE_NAME", title: $scope.Labels.CollegeName },
       { field: "TYPE", title: $scope.Labels.Type, editor: CollegeTypeEditor },
       { field: "UNDER_GRAD", title: $scope.Labels.UnderGrad, editor: UnderGradEditor, attributes: { "class": "textalignright" } },
       { field: "GRAD", title: $scope.Labels.Grad, editor: GradEditor, attributes: { "class": "textalignright" } },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.COLLEGE_ID;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var collegeType = '';
        var underGradStatus = '';
        var gradStatus = '';

        if (alterFlag !== "D") {
            if ($("#ddCollegeType").data("kendoDropDownList") !== null)
                collegeType = $("#ddCollegeType").data("kendoDropDownList").value();

            if ($("#ddUnderGradStatus").data("kendoDropDownList") !== null)
                underGradStatus = $("#ddUnderGradStatus").data("kendoDropDownList").value();

            if ($("#ddGradStatus").data("kendoDropDownList") !== null)
                gradStatus = $("#ddGradStatus").data("kendoDropDownList").value();
        }

        if (alterFlag === "I") {
            sData = "-1##" + dataItem.COLLEGE_NAME + '##' + collegeType + "##" + underGradStatus + "##" + gradStatus;
        }
        else if (alterFlag === "U") {
            sData = dataItem.COLLEGE_ID + "##" + dataItem.COLLEGE_NAME + '##' + collegeType + "##" + underGradStatus + "##" + gradStatus;
        }
        else if (alterFlag === "D") {
            sData = dataItem.COLLEGE_ID + "########";
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.CollegeType = [{ text: "LAW", value: "LAW" },
        { text: "OTHER", value: "OTHER" }];

    $scope.UnderGradStatus = [{ text: "ON", value: "1" },
    { text: "OFF", value: "0" }];

    $scope.GradStatus = [{ text: "ON", value: "1" },
    { text: "OFF", value: "0" }];

    function CollegeIdEditor(container, options) {
        $('<input id="collegeid" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function CollegeTypeEditor(container, options) {
        var valueToSelect = options.model.TYPE;
        $('<input id="ddCollegeType" required="required" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.CollegeType,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddCollegeType').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    function UnderGradEditor(container, options) {
        var valueToSelect = options.model.UNDER_GRAD;
        $('<input id="ddUnderGradStatus" required="required" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.UnderGradStatus,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddUnderGradStatus').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    function GradEditor(container, options) {
        var valueToSelect = options.model.GRAD;
        $('<input id="ddGradStatus" required="required" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.GradStatus,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddGradStatus').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    //--------------- END - edit templates ----------------------

}]);