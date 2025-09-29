lssMvcApp.controllerProvider.register("SupportData_SubSpecialtyCodesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridSUB_SPECIALTY_CODES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridSubSpecialtyCodes_DataSource = new kendo.data.DataSource({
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
                        url: getSubSpecialtyDataAPI,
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
                id: "SUB_SPECIALTY_ID",
                fields: {
                    SUB_SPECIALTY_ID: { hidden: true },
                    SUB_SPECIALTY_DESC: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    SPECIALTY_ID: { hidden: true },
                    SPECIALTY_DESC: {
                        defaultValue: {
                            SpecialtyId: 1, SpecialtyDesc: "abdominal surgery"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridSUB_SPECIALTY_CODES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridSUB_SPECIALTY_CODES_Options.dataSource = $scope.gridSubSpecialtyCodes_DataSource;
    $scope.gridSUB_SPECIALTY_CODES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridSUB_SPECIALTY_CODES_Options.autoBind = false;
    $scope.gridSUB_SPECIALTY_CODES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridSUB_SPECIALTY_CODES_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            var ddSpecialtyCode = $("#ddSpecialtyCode").data("kendoDropDownList");
            ddSpecialtyCode.select(1);
            ddSpecialtyCode.trigger("change");
        }
    }
    $scope.gridSUB_SPECIALTY_CODES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridSUB_SPECIALTY_CODES_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridSUB_SPECIALTY_CODES_Options.columns = [
       { field: "SUB_SPECIALTY_DESC", title: $scope.Labels.SubSpecialtyDesc },
       { field: "SPECIALTY_DESC", title: $scope.Labels.SpecialtyDesc, editor: SpecialtyDescEditor },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.SUB_SPECIALTY_ID;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I") {
            var specialtyDesc = $("#ddSpecialtyCode").data("kendoDropDownList").value();
            sData = "##" + dataItem.SUB_SPECIALTY_DESC + '##' + specialtyDesc;
        }
        else if (alterFlag === "U") {
            var specialtyDesc = $("#ddSpecialtyCode").data("kendoDropDownList").value();
            sData = dataItem.SUB_SPECIALTY_ID + "##" + dataItem.SUB_SPECIALTY_DESC + '##' + specialtyDesc;
        }
        else if (alterFlag === "D") {
            sData = dataItem.SUB_SPECIALTY_ID + "##########" + "0";
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.SpecialtyCodeList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getSpecialtyCodeAPI,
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

    function SpecialtyDescEditor(container, options) {
        var valueToSelect = options.model.SPECIALTY_ID;
        $('<input id="ddSpecialtyCode" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "SpecialtyDesc",
                            dataValueField: "SpecialtyId",
                            dataSource: $scope.SpecialtyCodeList,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddSpecialtyCode').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.SpecialtyId === valueToSelect;
                                    });
                                });
                            }
                        });
    }
    //--------------- END - edit templates ----------------------

}]);