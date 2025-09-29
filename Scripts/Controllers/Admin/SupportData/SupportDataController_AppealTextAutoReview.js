lssMvcApp.controllerProvider.register("SupportData_AppealAutoReviewCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;

    $scope.PhraseTypeCodeList = [{ PhraseTypeCode: 'BEG' }, { PhraseTypeCode: 'MID' }, { PhraseTypeCode: 'END' }, { PhraseTypeCode: 'EXACT' }];

    $scope.gridAppealAutoReview_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridAppealAutoReview_DataSource = new kendo.data.DataSource({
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
                        url: getAppealPhrasesAPI,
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
                id: "PhraseId",
                fields: {
                    PhraseId: { hidden: true },
                    Phrase: { hidden: false },
                    PhraseTypeCode: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridAppealAutoReview_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridAppealAutoReview_Options.dataSource = $scope.gridAppealAutoReview_DataSource;
    $scope.gridAppealAutoReview_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridAppealAutoReview_Options.autoBind = false;
    $scope.gridAppealAutoReview_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridAppealAutoReview_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
    }
    $scope.gridAppealAutoReview_Options.cancel = function (e) { preventAction = false; }
    $scope.gridAppealAutoReview_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }
    $scope.gridAppealAutoReview_Options.columns = [
       { field: "Phrase", title: $scope.Labels.Description },
       { field: "PhraseTypeCode", title: 'Position', editor: PhraseTypeEditor },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.PhraseId;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I") {
            var phraseType = $("#ddPhraseTypes").data("kendoDropDownList").value();
            sData = "##" + dataItem.Phrase + '##' + phraseType;
        }
        else if (alterFlag === "U") {
            var phraseType = $("#ddPhraseTypes").data("kendoDropDownList").value();
            sData = dataItem.PhraseId + "##" + dataItem.Phrase + '##' + phraseType;
        }
        else if (alterFlag === "D") {
            sData = dataItem.PhraseId + "##########" + "0";
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    function PhraseTypeEditor(container, options) {
        var valueToSelect = options.model.PhraseTypeCode;
        $('<input id="ddPhraseTypes" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "PhraseTypeCode",
                            dataValueField: "PhraseTypeCode",
                            dataSource: $scope.PhraseTypeCodeList,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddPhraseTypes').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.PhraseTypeCode === valueToSelect;
                                    });
                                });
                            }
                        });
    }

    //--------------- END - edit templates ----------------------

}]);