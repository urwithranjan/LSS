lssMvcApp.controllerProvider.register("SupportData_CurrencyRatesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;
 

    $scope.OldCurrencyCode = "";
    $scope.OldToCurrencyCode = "";
    $scope.OldStatus = "";

    $scope.gridCURRENCY_RATES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridCurrencyRates_DataSource = new kendo.data.DataSource({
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
                        url: getCurrencyRateDataAPI,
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
                id: "CURRENCY_CD",
                fields: {
                    CURRENCY_CD: { hidden: false },
                    TO_CURRENCY_CD: { hidden: false },
                    RATE: { hidden: false },
                    INDICATOR: {
                        defaultValue: {
                            text: "Y", value: "Y"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridCURRENCY_RATES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridCURRENCY_RATES_Options.dataSource = $scope.gridCurrencyRates_DataSource;
    $scope.gridCURRENCY_RATES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridCURRENCY_RATES_Options.autoBind = false;
    $scope.gridCURRENCY_RATES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridCURRENCY_RATES_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            $scope.OldCurrencyCode = e.model.CURRENCY_CD;
            $scope.OldToCurrencyCode = e.model.TO_CURRENCY_CD;
            $scope.OldStatus = e.model.INDICATOR;
        }
    }
    $scope.gridCURRENCY_RATES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridCURRENCY_RATES_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridCURRENCY_RATES_Options.columns = [
       {
           field: "CURRENCY_CD", title: $scope.Labels.CurrencyCode, editor: CurrencyCodeEditor
       },
       {
           field: "TO_CURRENCY_CD", title: $scope.Labels.TOCurrencyCode, editor: ToCurrencyCodeEditor
       },
       {
           field: "RATE", title: $scope.Labels.Rate, editor: RateEditor, attributes: { "class": "textalignright" }
       },
       {
           field: "INDICATOR", title: $scope.Labels.Active, editor: StatusEditor
       },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.TO_CURRENCY_CD;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function ValidateData() {
        var isValid = false;
        var selCurrencyCode = "";
        var selToCurrencyCode = "";

        if ($("#ddCurrencyCode").data("kendoDropDownList") !== null)
            selCurrencyCode = $("#ddCurrencyCode").data("kendoDropDownList").value();

        if ($("#ddToCurrencyCode").data("kendoDropDownList") !== null)
            selToCurrencyCode = $("#ddToCurrencyCode").data("kendoDropDownList").value();

        if (selCurrencyCode === "" || selToCurrencyCode === "") {
            bootbox.dialog({
                message: $scope.Labels.CurrencyCodeValidation,
                title: $scope.Labels.alertTitle,
                buttons: {
                    Ok: {
                        label: "Ok"
                    }
                }
            });
            return isValid;
        }

        var rate = parseFloat($("#txtRate").val());
        if (!rate) {
            bootbox.dialog({
                message: $scope.Labels.InvalidRateMessage,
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
        var selCurrencyCode = "";
        var selToCurrencyCode = "";
        var selStatus = "";

        if (alterFlag !== "D") {
            if ($("#ddCurrencyCode").data("kendoDropDownList") !== null)
                selCurrencyCode = $("#ddCurrencyCode").data("kendoDropDownList").value();

            if ($("#ddToCurrencyCode").data("kendoDropDownList") !== null)
                selToCurrencyCode = $("#ddToCurrencyCode").data("kendoDropDownList").value();

            if ($("#ddStatus").data("kendoDropDownList") !== null)
                selStatus = $("#ddStatus").data("kendoDropDownList").value();
        }
        if (alterFlag === "I") {
            sData = dataItem.RATE + "##" + selToCurrencyCode + '##' + selCurrencyCode + "##" + selStatus + "##" + $scope.OldCurrencyCode + "##" + $scope.OldToCurrencyCode + "##" + $scope.OldStatus;
        }
        else if (alterFlag === "U") {
            sData = dataItem.RATE + "##" + selToCurrencyCode + '##' + selCurrencyCode + "##" +selStatus + "##" +$scope.OldCurrencyCode + "##" +$scope.OldToCurrencyCode + "##" +$scope.OldStatus;
        }
        else if (alterFlag === "D") {
            sData = "##" + dataItem.TO_CURRENCY_CD + "##" + dataItem.CURRENCY_CD + "##" + dataItem.INDICATOR;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.Status = [{
        text: "Y", value: "Y"
    },
    { text: "N", value: "N" }];

    $scope.CurrencyCodeList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getCurrencyCodeAPI,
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
        var valueToSelect = options.model.INDICATOR;
        $('<input id="ddStatus" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                    autoBind: true,
                                    dataTextField: "text",
                                    dataValueField: "value",
                                    dataSource: $scope.Status,
                                    dataBound: function (e) {
                                        setTimeout(function () {
                                            $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                                return dataItem.value === valueToSelect;
                                            });
                                        });
                                    }
        })
    }

    function CurrencyCodeEditor(container, options) {
        var valueToSelect = options.model.CURRENCY_CD;
        $('<input id="ddCurrencyCode" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "CURRENCY_CD",
                                dataValueField: "CURRENCY_CD",
                                dataSource: $scope.CurrencyCodeList,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.CURRENCY_CD === valueToSelect;
                                        });
                                    });
                                }
        });
    }

    function ToCurrencyCodeEditor(container, options) {
        var valueToSelect = options.model.TO_CURRENCY_CD;
        $('<input id="ddToCurrencyCode" name="' + options.field + '"/>')
                    .appendTo(container)
                            .kendoDropDownList({
                                    autoBind: true,
                                    dataTextField: "CURRENCY_CD",
                                    dataValueField: "CURRENCY_CD",
                                    dataSource: $scope.CurrencyCodeList,
                                    dataBound: function (e) {
                                        setTimeout(function () {
                                            $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                                return dataItem.CURRENCY_CD === valueToSelect;
                                            });
                                        });
                                    }
        });
    }

    function RateEditor(container, options) {
        $('<input id="txtRate" class="k-textbox" type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    //$("#txtRate").keypress(function (e) {
    //    var validChar = true;
    //    var keycode = e.charCode || e.keyCode;
    //    if (keycode == 9 || keycode == 46 || (keycode >= 48 && keycode <= 57)) {
    //        if (keycode == 46) {
    //            if ($(this).val().indexOf('.') == -1) // first time decimal entry
    //                validChar = true;
    //            else
    //                validChar = false;
    //        }
    //        else
    //            validChar = true;
    //    }
    //    else {
    //        validChar = false;
    //    }
    //});

    //--------------- END - edit templates ----------------------

}]);