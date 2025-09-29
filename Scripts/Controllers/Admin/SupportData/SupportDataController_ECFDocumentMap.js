lssMvcApp.controllerProvider.register("SupportData_ECFDocMapCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridECFDocMap_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridECFDocMap_DataSource = new kendo.data.DataSource({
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
                        url: getEcfDocumentMapDataAPI,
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
                id: "ECF_DOCUMENT_MAP_ID",
                fields: {
                    LSS_DOC_TYPE_ID: { hidden: false },
                    ECF_DOC_TYPE: { hidden: false },
                    ECF_SUB_TYPE: { hidden: false },
                    ROUTE_TO_NEWMAIL_IND: {
                        defaultValue: {
                            text: "Y", value: "Y"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridECFDocMap_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridECFDocMap_Options.dataSource = $scope.gridECFDocMap_DataSource;
    $scope.gridECFDocMap_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridECFDocMap_Options.autoBind = false;
    $scope.gridECFDocMap_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridECFDocMap_Options.edit = function (e) { preventAction = true; }
    $scope.gridECFDocMap_Options.cancel = function (e) { preventAction = false; }
    $scope.gridECFDocMap_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridECFDocMap_Options.columns = [
       { field: "ECF_DOCUMENT_MAP_ID", title: $scope.Labels.Code, editor: CodeEditor },
       { field: "LSS_DOC_TYPE_ID", title: $scope.Labels.LssDocumentType, editor: DocTypeEditor },
       { field: "ECF_DOC_TYPE", title: $scope.Labels.EcfDocType },
       { field: "ECF_SUB_TYPE", title: $scope.Labels.EcfSubType },
       { field: "ROUTE_TO_NEWMAIL_IND", title: $scope.Labels.RouteToNewmailInd, editor: EmailIndEditor },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var isValid = ValidateData();
        if (isValid) {
            var _data = PrepareData(flag, options.data);
            $scope.AlterSupportTableData(flag, _data);

            var gridName = '#grid' + $scope.SelectedTable;
            var grid = $(gridName).data("kendoGrid");
            grid.dataSource.read();
        }
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.ECF_DOCUMENT_MAP_ID;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function ValidateData() {
        var isValid = false;
        var docTypeId = "";

        if ($("#ddDocTypeList").data("kendoDropDownList") !== null)
            docTypeId = $("#ddDocTypeList").data("kendoDropDownList").value();

        if (docTypeId === "") {
            bootbox.dialog({
                message: $scope.Labels.DocTypeSelectionMsg,
                title: $scope.Labels.alertTitle,
                buttons: {
                    Ok: {
                        label: "Ok"
                    }
                }
            });
            return isValid;
        }

        return true;
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var docTypeId = "";
        var EmailInd = "";
        if (alterFlag !== "D") {
            if ($("#ddDocTypeList").data("kendoDropDownList") !== null)
                docTypeId = $("#ddDocTypeList").data("kendoDropDownList").value();

            if ($("#ddEmailIndList").data("kendoDropDownList") !== null)
                EmailInd = $("#ddEmailIndList").data("kendoDropDownList").value();
        }
        if (alterFlag === "I") {
            sData = dataItem.ECF_DOCUMENT_MAP_ID + "##" + docTypeId + "##" + dataItem.ECF_DOC_TYPE + "##" + dataItem.ECF_SUB_TYPE + "##" + EmailInd;
        }
        else if (alterFlag === "U") {
            sData = dataItem.ECF_DOCUMENT_MAP_ID + "##" + docTypeId + "##" + dataItem.ECF_DOC_TYPE + "##" + dataItem.ECF_SUB_TYPE + "##" + EmailInd;
        }
        else if (alterFlag === "D") {
            sData = dataItem.ECF_DOCUMENT_MAP_ID + "##" + dataItem.LSS_DOC_TYPE_ID + "##" + dataItem.ECF_DOC_TYPE + "##" + dataItem.ECF_SUB_TYPE + "##" + dataItem.ROUTE_TO_NEWMAIL_IND;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.EmailIndicatorList = [{ text: "Y", value: "Y" },
            { text: "N", value: "N" }]

    $scope.DocTypeList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getAllDocumentTypeAPI,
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

    function EmailIndEditor(container, options) {
        var valueToSelect = options.model.ROUTE_TO_NEWMAIL_IND;
        $('<input id="ddEmailIndList" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.EmailIndicatorList,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddEmailIndList').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    function DocTypeEditor(container, options) {
        var valueToSelect = options.model.LSS_DOC_TYPE_ID;
        $('<input id="ddDocTypeList" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "DOC_TYPE_DESC",
                            dataValueField: "DOC_TYPE_ID",
                            dataSource: $scope.DocTypeList,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddDocTypeList').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.DOC_TYPE_ID === valueToSelect;
                                    });
                                });
                            }
                        });
    }

    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    //--------------- END - edit templates ----------------------
}]);