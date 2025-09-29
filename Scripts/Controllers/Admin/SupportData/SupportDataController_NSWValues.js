lssMvcApp.controllerProvider.register("SupportData_NSWValuesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridNSW_VALUES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridNSW_VALUES'));

    $scope.gridNSWValues_DataSource = new kendo.data.DataSource({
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
                        url: getDDLTemplateDataAPI,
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
                    Type: {
                        defaultValue: {
                            text: "ROOTS", value: "ROOTS"
                        }
                    },
                    Des: {
                       nullable: true
                    }
                }
            }
        },
        pageSize: $scope.gridNSW_VALUES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridNSW_VALUES_Options.dataSource = $scope.gridNSWValues_DataSource;
    $scope.gridNSW_VALUES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridNSW_VALUES_Options.autoBind = false;
    $scope.gridNSW_VALUES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridNSW_VALUES_Options.edit = function (e) { preventAction = true; }
    $scope.gridNSW_VALUES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridNSW_VALUES_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridNSW_VALUES');
        if ($scope.SelectedTable === "NARRATIVE_SEARCH_WORDS") {
            $scope.Labels.Code = "Compliance Code";
            $scope.Labels.Type = "Search Type Code";
            $scope.Labels.Description = "Search Words";
        }
        else {
            $scope.Labels.Code = "Code";
            $scope.Labels.Type = "Type";
            $scope.Labels.Description = "Description";
        }
    }

    $scope.gridNSW_VALUES_Options.columns = [
       { field: "Code", title: $scope.Labels.Code },
       { field: "Type", title: $scope.Labels.Type, editor: typeDropDownEditor },
       { field: "Des", title: $scope.Labels.Description, editor: DescriptionEditor },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridNSW_VALUES').data("kendoGrid");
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
            sData = "##" + dataItem.Code + "##" + dataItem.Type.value + "##" + dataItem.Des;
        else if (alterFlag === "U")
            sData = dataItem.Id + "##" + dataItem.Code + "##" + dataItem.Type + "##" + dataItem.Des;
        else if (alterFlag === "D")
            sData = dataItem.Id + "####" + dataItem.Des;
        return sData;
    }

    //--------------- START - edit templates ----------------------
    $scope.SearchTypeList = [
        { text: "ROOTS", value: "ROOTS" },
        { text: "OBJECTS", value: "OBJECTS" },
        { text: "NULLIFIERS", value: "NULLIFIERS" },
        { text: "COMMUNICATIONS", value: "COMMUNICATIONS" },
        { text: "CONNECTORS", value: "CONNECTORS" },
        { text: "PARANOUNS", value: "PARANOUNS" },
        { text: "PARAVERBS", value: "PARAVERBS" },
        { text: "SHORTNULLIFIERS", value: "SHORTNULLIFIERS" },
        { text: "SUBJECTS", value: "SUBJECTS" }
    ]

    function typeDropDownEditor(container, options) {
        var valueToSelect = options.model.Type;
        if ($scope.SelectedTable === 'NARRATIVE_SEARCH_WORDS') {
            $('<input id="ddType" required name="' + options.field + '"/>')
                            .appendTo(container)
                                .kendoDropDownList({
                                    autoBind: true,
                                    dataTextField: "text",
                                    dataValueField: "value",
                                    dataSource: $scope.SearchTypeList,
                                    dataBound: function (e) {
                                        setTimeout(function () {
                                            $('#ddType').data('kendoDropDownList').select(function (dataItem) {
                                                return dataItem.value === valueToSelect;
                                            });
                                        });
                                    }
                                });
        }
        else {
            $('<input id="txtType" class="k-textbox" type="Text" name="' + options.field + '"/>')
           .appendTo(container);
        }
    }

    function DescriptionEditor(container, options) {
        if ($scope.SelectedTable === 'NARRATIVE_SEARCH_WORDS') {
            $('<textarea id="txtDes" data-bind="value: ' + options.field + '" cols="45" rows="3"></textarea>')
           .appendTo(container);
        }
        else {
            $('<input id="txtDes" class="k-textbox" type="Text" name="' + options.field + '"/>')
           .appendTo(container);
        }
    }
    //--------------- END - edit templates ----------------------

}]);