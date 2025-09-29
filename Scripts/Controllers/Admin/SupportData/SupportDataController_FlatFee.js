lssMvcApp.controllerProvider.register("SupportData_FlatFeeCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridFLAT_FEE_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridFlatFee_DataSource = new kendo.data.DataSource({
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
                        url: getFlatFeeDataAPI,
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
                id: "FF_CD",
                fields: {
                    FF_CD: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    FF_EFF_DATE: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    FF_EXP_DATE: { hidden: false },
                    FF_STATUS_CD: {
                        defaultValue: {
                            text: "Active", value: "A"
                        }
                    },
                    FF_CLASSIFICATION: { hidden: false },
                    FF_AMT: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridFLAT_FEE_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridFLAT_FEE_Options.dataSource = $scope.gridFlatFee_DataSource;
    $scope.gridFLAT_FEE_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridFLAT_FEE_Options.autoBind = false;
    $scope.gridFLAT_FEE_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridFLAT_FEE_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
            $("#effDateEditor").prop("disabled", false);
        }
    }
    $scope.gridFLAT_FEE_Options.cancel = function (e) { preventAction = false; }
    $scope.gridFLAT_FEE_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }
    $scope.gridFLAT_FEE_Options.columns = [
       { field: "FF_CD", title: $scope.Labels.Code, editor: CodeEditor },
       { field: "FF_EFF_DATE", title: $scope.Labels.EffectiveDate, editor: EffDateEditor },
       { field: "FF_EXP_DATE", title: $scope.Labels.ExpirationDate, editor: ExpDateEditor },
       { field: "FF_STATUS_CD", title: $scope.Labels.Status, editor: statusEditor },
       { field: "FF_CLASSIFICATION", title: $scope.Labels.Classification },
       { field: "FF_AMT", title: $scope.Labels.Amount, editor: AmountEditor },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.FF_CD;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function ValidateData() {
        var isValid = false;

        var dateVal = $("#effDateEditor").val();
        var inputDate = kendo.parseDate(dateVal, "MM/dd/yyyy");
        if (!inputDate) {
            bootbox.dialog({
                message: $scope.Labels.InvalidEffDateMsg,
                title: $scope.Labels.alertTitle,
                buttons: {
                    Ok: {
                        label: "Ok"
                    }
                }
            });
            return isValid;
        }

        dateVal = $("#expDateEditor").val();
        inputDate = kendo.parseDate(dateVal, "MM/dd/yyyy");
        if (!inputDate) {
            bootbox.dialog({
                message: $scope.Labels.InvalidExpDateMsg,
                title: $scope.Labels.alertTitle,
                buttons: {
                    Ok: {
                        label: "Ok"
                    }
                }
            });
            return isValid;
        }

        var amount = parseFloat($("#txtAmount").val());
        if (!amount) {
            bootbox.dialog({
                message: $scope.Labels.InvalidAmountMessage,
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
        var statusCode = '';

        if (alterFlag !== "D") {
            if ($("#ddStatusList").data("kendoDropDownList") !== null)
                statusCode = $("#ddStatusList").data("kendoDropDownList").value();
        }

        var EffDate = new Date(dataItem.FF_EFF_DATE);
        EffDate = (EffDate.getMonth() + 1) + "/" + EffDate.getDate() + "/" + EffDate.getFullYear();
        
        var ExpDate = new Date(dataItem.FF_EXP_DATE);
        ExpDate = (ExpDate.getMonth() + 1) + "/" + ExpDate.getDate() + "/" + ExpDate.getFullYear();

        if (alterFlag === "I")
            sData = dataItem.FF_CD + "##" + EffDate + "##" + ExpDate + "##" + statusCode + "##" + dataItem.FF_CLASSIFICATION + "##" + parseFloat(dataItem.FF_AMT).toFixed(2);
        else if (alterFlag === "U")
            sData = dataItem.FF_CD + "##" + EffDate + "##" + ExpDate + "##" + statusCode + "##" + dataItem.FF_CLASSIFICATION + "##" + parseFloat(dataItem.FF_AMT).toFixed(2);
        else if (alterFlag === "D")
            sData = dataItem.FF_CD + "##" + EffDate + "##" + ExpDate + "##" + dataItem.FF_STATUS_CD + "##" + dataItem.FF_CLASSIFICATION + "##" + parseFloat(dataItem.FF_AMT).toFixed(2);

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.StatusList = [{ text: "Active", value: "A" },
                { text: "Inactive", value: "I" }]

    function statusEditor(container, options) {
        var valueToSelect = options.model.FF_STATUS_CD;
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

    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function EffDateEditor(container, options) {
        $('<input id="effDateEditor" class="dateinput" kendo-date-picker required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function ExpDateEditor(container, options) {
        $('<input id="expDateEditor" class="dateinput" kendo-date-picker type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function AmountEditor(container, options) {
        $('<input id="txtAmount" class="k-textbox" type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    $(".dateinput").keypress(function (e) {
        dataChanged = true;
        var keycode = evt.charCode || evt.keyCode;

        var dateLen = $('#' + this.id).val().length;
        if (dateLen >= 10) return false;

        if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) { // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
            return true;
        } else {
            return false;
        }
    });

    $("#txtAmount").keypress(function (e) {
        var validChar = true;
        var keycode = e.charCode || e.keyCode;
        if (keycode == 9 || keycode == 46 || (keycode >= 48 && keycode <= 57)) {
            if (keycode == 46) {
                if ($(this).val().indexOf('.') == -1) // first time decimal entry
                    validChar = true;
                else
                    validChar = false;
            }
            else
                validChar = true;
        }
        else {
            validChar = false;
        }
    });

    //--------------- END - edit templates ----------------------

}]);