lssMvcApp.controllerProvider.register("SupportData_NotesRefCodesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;
     

    $scope.gridNotesRefcodes_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridNotesRefcodes_DataSource = new kendo.data.DataSource({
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
                        url: getNotesReferenceCodesAPI,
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
                id: "NOTES_REFERENCE_TYPE_CD",
                fields: {
                    NOTES_REFERENCE_TYPE_CD: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    NOTES_REFERENCE_TYPE_DESC: { hidden: false },
                    NOTES_REFERENCE_DETAIL_ID_COL: { hidden: false },
                    DO_NOT_SHOW_LF_IND: {
                        defaultValue: {
                            text: "Yes", value: "Y"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridNotesRefcodes_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridNotesRefcodes_Options.dataSource = $scope.gridNotesRefcodes_DataSource;
    $scope.gridNotesRefcodes_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridNotesRefcodes_Options.autoBind = false;
    $scope.gridNotesRefcodes_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridNotesRefcodes_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
    }
    $scope.gridNotesRefcodes_Options.cancel = function (e) { preventAction = false; }
    $scope.gridNotesRefcodes_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }
    $scope.gridNotesRefcodes_Options.columns = [
       { field: "NOTES_REFERENCE_TYPE_CD", title: $scope.Labels.Code, editor: CodeEditor },
       { field: "NOTES_REFERENCE_TYPE_DESC", title: $scope.Labels.Description },
       { field: "NOTES_REFERENCE_DETAIL_ID_COL", title: $scope.Labels.DetailId },
       { field: "DO_NOT_SHOW_LF_IND", title: $scope.Labels.DoNotShowLawFirmIndicator, editor: LFIndicatorEditor },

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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.NOTES_REFERENCE_TYPE_CD;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var LFIndicator = '';
        if (alterFlag !== "D") {
            if ($("#ddLFIndicator").data("kendoDropDownList") !== null)
                LFIndicator = $("#ddLFIndicator").data("kendoDropDownList").value();
        }
        if (alterFlag === "I")
            sData = dataItem.NOTES_REFERENCE_TYPE_CD + "##" + dataItem.NOTES_REFERENCE_TYPE_DESC + "##" + dataItem.NOTES_REFERENCE_DETAIL_ID_COL + "##" + LFIndicator;
        else if (alterFlag === "U")
            sData = dataItem.NOTES_REFERENCE_TYPE_CD + "##" + dataItem.NOTES_REFERENCE_TYPE_DESC + "##" + dataItem.NOTES_REFERENCE_DETAIL_ID_COL + "##" + LFIndicator;
        else if (alterFlag === "D")
            sData = dataItem.NOTES_REFERENCE_TYPE_CD + "##########" + "0";
        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.lfIndicator = [{ text: "Yes", value: "Y" },
                { text: "No", value: "N" }]

    function LFIndicatorEditor(container, options) {
        var valueToSelect = options.model.DO_NOT_SHOW_LF_IND;
        $('<input id="ddLFIndicator" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.lfIndicator,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddLFIndicator').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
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