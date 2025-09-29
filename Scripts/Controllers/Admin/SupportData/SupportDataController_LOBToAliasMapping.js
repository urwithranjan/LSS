lssMvcApp.controllerProvider.register("SupportData_LOBToAliasCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;

    $scope.OldLOBCode = "";

    $scope.gridLOB_TO_ALIAS_MAPPING_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridLOBToAlias_DataSource = new kendo.data.DataSource({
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
                        url: getLOBAliasDataAPI,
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
                id: "LINE_OF_BUSINESS_CD",
                fields: {
                    LINE_OF_BUSINESS_CD: { hidden: false },
                    ALIAS_CD: { hidden: false },
                    ACCOUNT_NO: { hidden: false },
                    ALIAS_CD_FOR_10K: { hidden: false },
                    ALIAS_CD_FOR_50K: { hidden: false },
                    ALIAS_CD_FOR_100K: { hidden: false },
                    ACCOUNT_NO_FOR_10_50_100K: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridLOB_TO_ALIAS_MAPPING_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridLOB_TO_ALIAS_MAPPING_Options.dataSource = $scope.gridLOBToAlias_DataSource;
    $scope.gridLOB_TO_ALIAS_MAPPING_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridLOB_TO_ALIAS_MAPPING_Options.autoBind = false;
    $scope.gridLOB_TO_ALIAS_MAPPING_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridLOB_TO_ALIAS_MAPPING_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            $scope.OldLOBCode = e.model.LINE_OF_BUSINESS_CD;
        }
    }
    $scope.gridLOB_TO_ALIAS_MAPPING_Options.cancel = function (e) { preventAction = false; }
    $scope.gridLOB_TO_ALIAS_MAPPING_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridLOB_TO_ALIAS_MAPPING_Options.columns = [
       { field: "LINE_OF_BUSINESS_CD", title: $scope.Labels.LineOfBusinessCode, editor: LOBCodesListEditor },
       { field: "ALIAS_CD", title: $scope.Labels.AliasCode },
       { field: "ACCOUNT_NO", title: $scope.Labels.AccountNo },
       { field: "ALIAS_CD_FOR_10K", title: $scope.Labels.Alias10K },
       { field: "ALIAS_CD_FOR_50K", title: $scope.Labels.Alias50K },
       { field: "ALIAS_CD_FOR_100K", title: $scope.Labels.Alias100K },
       { field: "ACCOUNT_NO_FOR_10_50_100K", title: $scope.Labels.AccountNo10K50K100K },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.LINE_OF_BUSINESS_CD;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var ddLOBCode = '';
        if (alterFlag !== "D") {
            if ($("#ddLOBCode").data("kendoDropDownList") !== null)
                ddLOBCode = $("#ddLOBCode").data("kendoDropDownList").value();
        }
        if (alterFlag === "I") {
            sData = ddLOBCode + "##" + dataItem.ALIAS_CD + '##' + dataItem.ACCOUNT_NO + '##' + dataItem.ALIAS_CD_FOR_10K + '##' + dataItem.ALIAS_CD_FOR_50K + '##' + dataItem.ALIAS_CD_FOR_100K + '##' + dataItem.ACCOUNT_NO_FOR_10_50_100K + '##' + $scope.OldLOBCode;
        }
        else if (alterFlag === "U") {
            sData = ddLOBCode + "##" + dataItem.ALIAS_CD + '##' + dataItem.ACCOUNT_NO + '##' + dataItem.ALIAS_CD_FOR_10K + '##' + dataItem.ALIAS_CD_FOR_50K + '##' + dataItem.ALIAS_CD_FOR_100K + '##' + dataItem.ACCOUNT_NO_FOR_10_50_100K + '##' + $scope.OldLOBCode;
        }
        else if (alterFlag === "D") {
            sData = dataItem.LINE_OF_BUSINESS_CD + "##" + dataItem.ALIAS_CD + '##' + dataItem.ACCOUNT_NO + '##' + dataItem.ALIAS_CD_FOR_10K + '##' + dataItem.ALIAS_CD_FOR_50K + '##' + dataItem.ALIAS_CD_FOR_100K + '##' + dataItem.ACCOUNT_NO_FOR_10_50_100K + '##' + '';
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.LOBCodesList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLOBCodeAPI,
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

    function LOBCodesListEditor(container, options) {
        var valueToSelect = options.model.LINE_OF_BUSINESS_CD;
        $('<input id="ddLOBCode" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "LINE_OF_BUSINESS_DESC",
                            dataValueField: "LINE_OF_BUSINESS_CD",
                            dataSource: $scope.LOBCodesList,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddLOBCode').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.LINE_OF_BUSINESS_CD === valueToSelect;
                                    });
                                    if ($('#ddLOBCode').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                        $('#ddLOBCode').data('kendoDropDownList').select(0);
                                    }
                                });
                            }
                        });
    }
    //--------------- END - edit templates ----------------------

}]);