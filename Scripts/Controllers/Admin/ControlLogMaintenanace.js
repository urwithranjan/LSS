lssMvcApp.controllerProvider.register("ControlLogMaintCtrl", ['$scope', 'commonLssService', '$http', '$filter', '$state', function ($scope, commonLssService, $http, $filter, $state) {
    updateTokens();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var ismInvoiceId;
    var Phase;
    var controlLogId;
    var selectedControlLogId;
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.ControlLogMaintGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Control Log  Maintenance Export', 'ControlLogMaintGrid'));
    $scope.DisableWithdrawPreInvoice = true;
    $scope.DisableCheckHiddenInvoice = true;
    $scope.DisableViewOriginalInvoice = true;
    $('#WithdrawPreInvoice').css('opacity', '.5');
    $('#CheckHiddenInvoice').css('opacity', '.5');
    $('#ViewOriginalInvoice').css('opacity', '.5');
    SetFocus('txtControlLog', 500, 1);
    $scope.txtControlLogID = '';
    $scope.txtSubmitterName = '';

    $scope.WithdrawPreInvoice = function () {
        bootbox.dialog({
            message: $scope.Labels.MsgWithdrawInvoice,
            title: $scope.Labels.CntrlWarn,
            buttons: {
                Yes: {
                    label: $scope.Labels.CntrlYes,
                    callback: function () {
                        $.ajax({
                            url: withdrawPreSubmission,
                            data: {
                                envId: Env,
                                controlLogId: controlLogId,
                                employeeId: EmployeeId,
                                ismId: ismInvoiceId
                            },
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                $scope.currentPage = $scope.ControlLogMaintGridOptions.dataSource.page();
                                $scope.ControlLogMaintGridOptions.dataSource.read();
                                $scope.ControlLogMaintGridOptions.dataSource.page($scope.currentPage);
                            },
                            error: function (result) {
                                $scope.currentPage = $scope.ControlLogMaintGridOptions.dataSource.page();
                                $scope.ControlLogMaintGridOptions.dataSource.read();
                                $scope.ControlLogMaintGridOptions.dataSource.page($scope.currentPage);
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.CntrlNo
                }
            }
        });
    }

    $scope.ControlLogMaintDataSource = new kendo.data.DataSource({        
        transport: {
            read: {
                url: getControlLogDataAPI,
                dataType: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
            },
            parameterMap: function (data, type) {             
                var sort = $("#ControlLogMaintGrid").data("kendoGrid").dataSource.sort();
                $scope.gridData = $scope.takeGridData(data);
                $scope.gridData.PageNumber = data.page;
                $scope.gridData.SortColumn = $scope.GetGridSortColumn(sort);
                $scope.gridData.gridFilter = $scope.GetGridFilterData($("#ControlLogMaintGrid").data("kendoGrid").dataSource.filter());
                return JSON.stringify($scope.gridData);
            }
        },
        serverPaging: true,
        serverFiltering: true,
        schema: {
            model: {
                id: "ControlLogId",
                fields: {
                    Phase: { type: "string" },
                    ControlLogId: { type: "string" },
                    SubmittedDate: { type: "date" },
                    SubmittedBy: { type: "string" },
                    SubmittedByCompany: { type: "string" },
                    InvoiceFileName: { type: "string" },
                    InvoiceNo: { type: "string" },
                    LawFirm: { type: "string" },
                    MatterId: { type: "string" },
                    MatterName: { type: "string" },
                    OriginalInvAmt: { type: "number" },
                    Total: { type: "number" }


                }
            },
            total: function (response) {
                if (response == null)
                    return 0;
                else
                    return response[0].Total;
            }
        },
        pageSize: $scope.ControlLogMaintGridOptions.pageable.pageSize,

    });
    $scope.ControlLogMaintGridOptions.dataBound = function (e) {
        $scope.DisableWithdrawPreInvoice = true;
        $scope.DisableCheckHiddenInvoice = true;
        $scope.DisableViewOriginalInvoice = true;
        $('#WithdrawPreInvoice').css('opacity', '.5');
        $('#CheckHiddenInvoice').css('opacity', '.5');
        $('#ViewOriginalInvoice').css('opacity', '.5');
        commonLssService.CheckGrid('LSS Control Log  Maintenance Export', 'ControlLogMaintGrid');
    }
    $scope.ControlLogMaintGridOptions.dataSource = $scope.ControlLogMaintDataSource;
    $scope.ControlLogMaintGridOptions.autoBind = true;
    $scope.ControlLogMaintGridOptions.scrollable = true;
    $scope.ControlLogMaintGridOptions.resizable = true;
    $scope.ControlLogMaintGridOptions.selectable = "row";
    $scope.ControlLogMaintGridOptions.columns = [{ field: "Phase", title: $scope.Labels.ColumnPhase, minScreenWidth: mobileWidth },
        { field: "ControlLogId", title: $scope.Labels.ColumnControlLogId, minScreenWidth: mobileWidth, attributes: { "class": "textalignright" }},
        { field: "SubmittedDate", format: "{0: MM/dd/yyyy}", title: $scope.Labels.ColumnSubmittedDate, minScreenWidth: mobileWidth },
        { field: "SubmittedBy", title: $scope.Labels.ColumnSubmittedBy, minScreenWidth: mobileWidth },
        { field: "SubmittedByCompany", title: $scope.Labels.ColumnSubmittedByCompany, minScreenWidth: mobileWidth },
        { field: "InvoiceFileName", title: $scope.Labels.ColumnInvoiceFileName, minScreenWidth: mobileWidth },
        { field: "InvoiceNo", title: $scope.Labels.ColumnInvoiceNo, minScreenWidth: mobileWidth,attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
        { field: "LawFirm", title: $scope.Labels.ColumnLawFirm, minScreenWidth: mobileWidth },
        { field: "MatterId", title: $scope.Labels.ColumnMatterId, minScreenWidth: mobileWidth,attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
        { field: "MatterName", title: $scope.Labels.ColumnMatterName, minScreenWidth: mobileWidth },
        { field: "OriginalInvAmt", title: $scope.Labels.ColumnOriginalInvAmt, minScreenWidth: mobileWidth, format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: {
                "class": "textalignright"
        }
        }]

    $scope.GetGridSortColumn = function (data) {
        if (data) {
            if (data.length != 0) {
                switch (data[0].field) {
                    case "Phase":
                        gridsortColumn = "phase" + " " + data[0].dir;
                        break;
                    case "ControlLogId":
                        gridsortColumn = "control_log_id" + " " + data[0].dir;
                        break;
                    case "SubmittedDate":
                        gridsortColumn = "RECEIPT_DTM" + " " + data[0].dir;
                        break;
                    case "SubmittedBy":
                        gridsortColumn = "submitted_by" + " " + data[0].dir;
                        break;
                    case "SubmittedByCompany":
                        gridsortColumn = "company_name" + " " + data[0].dir;
                        break;
                    case "InvoiceFileName":
                        gridsortColumn = "invoice_text_file_name" + " " + data[0].dir;
                        break;
                    case "InvoiceNo":
                        gridsortColumn = "firm_invoice_no" + " " + data[0].dir;
                        break;
                    case "LawFirm":
                        gridsortColumn = "law_firm" + " " + data[0].dir;
                        break;
                    case "MatterId":
                        gridsortColumn = "matter_id" + " " + data[0].dir;
                        break;
                    case "MatterName":
                        gridsortColumn = "matter_name" + " " + data[0].dir;
                        break;
                    case "OriginalInvAmt":
                        gridsortColumn = "original_invoice_amt" + " " + data[0].dir;
                        break;
                }
            }
            else {
                gridsortColumn = "";
            }
        }
        else {
            gridsortColumn = "";
        }
        return gridsortColumn;
    };

    $scope.takeGridData = function (data) {
        return {
            SortColumn: "",
            SortOrder: "",
            PageNumber: "1",
            TotalRecordToFetch: data.pageSize,
            ControlLogID: $('#txtControlLog').val(),
            SubmitterName: $('#txtSubmitter').val(),
            SubDateFrom: $filter('date')($('#SubmitDTFrom').val(), 'MM/dd/yyyy'),
            SubDateTo: $filter('date')($('#SubmitDTTo').val(), 'MM/dd/yyyy'),

        };
    };

    $scope.onSelectControlLog = function () {
        var grid = $("#ControlLogMaintGrid").data("kendoGrid");
        var selectedRow = grid.dataItem(grid.select());
        var sel = grid.select();
        ismInvoiceId = selectedRow.IsmInvoiceId;
        controlLogId = selectedRow.ControlLogId;
        selectedControlLogId = controlLogId;
        Phase = selectedRow.Phase;
        $(sel).removeClass("k-state-selected");
        if (grid.tbody.children('tr').hasClass("highlight")) {
            $(sel).removeClass("highlight");
            grid.tbody.children('tr').removeClass("highlight");
            $scope.DisableWithdrawPreInvoice = true;
            $scope.DisableCheckHiddenInvoice = true;
            $scope.DisableViewOriginalInvoice = true;
            $('#WithdrawPreInvoice').css('opacity', '.5');
            $('#ViewOriginalInvoice').css('opacity', '.5');
            $('#CheckHiddenInvoice').css('opacity', '.5');
        }

        else {
            $(sel).addClass("highlight");
            $scope.DisableWithdrawPreInvoice = false;
            $scope.DisableViewOriginalInvoice = false;
            $('#WithdrawPreInvoice').css('opacity', '1');

            $('#ViewOriginalInvoice').css('opacity', '1');
            if (Phase === "Hidden in ABR" || Phase === "ABR Errors") {
                $scope.DisableCheckHiddenInvoice = false;
                $('#CheckHiddenInvoice').css('opacity', '1');
            }
        }

    };

    $scope.CheckControlLog = function () {

        if (ismInvoiceId !== 0) {
            $.ajax({
                url: getCheckControlLog,
                data: {
                    ismInfo: ismInvoiceId + "~" + "false" + "~" + EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {

                    if (result !== -1) {
                        if (result == 0) {
                            bootbox.dialog({
                                message: $scope.Labels.MsgInvAna,
                                title: $scope.Labels.CntrlQues,
                                buttons: {
                                    Yes: {
                                        label: $scope.Labels.CntrlYes,
                                        callback: function () {
                                            $.ajax({
                                                url: getCheckControlLog,
                                                data: {
                                                    ismInfo: ismInvoiceId + "~" + "true" + "~" + EmployeeId
                                                },
                                                dataType: "json",
                                                async: false,
                                                success: function (result) {
                                                    if (result === -1) {
                                                        bootbox.dialog({
                                                            message: "Error occurred while connecting service from ISM",
                                                            title: "Warning",
                                                            buttons: {
                                                                Yes: {
                                                                    label: "Ok",
                                                                    callback: function () {
                                                                    }
                                                                }
                                                            }
                                                        });
                                                    }
                                                    else {
                                                        $scope.currentPage = $scope.ControlLogMaintGridOptions.dataSource.page();
                                                        $scope.ControlLogMaintGridOptions.dataSource.read();
                                                        $scope.ControlLogMaintGridOptions.dataSource.page($scope.currentPage);                                                        
                                                    }
                                                },
                                                error: function (result) {
                                                    alert("Error occurred while connecting service from ISM and Move invoices to Analysis phase");
                                                }
                                            });
                                        }
                                    },
                                    No: {
                                        label: $scope.Labels.CntrlNo
                                    }
                                }
                            });
                        }
                        else {
                            bootbox.dialog({
                                message: $scope.Labels.MsgInvABR,
                                title: $scope.Labels.CntrlQues,
                                buttons: {
                                    Yes: {
                                        label: $scope.Labels.CntrlYes,
                                        callback: function () {
                                            if (Phase === "Hidden in ABR") {
                                                $.ajax({
                                                    url: updateControlLogToPCE,
                                                    data: {
                                                        envId: Env,
                                                        controlLogId: controlLogId,
                                                    },
                                                    dataType: "json",
                                                    async: false,
                                                    success: function (result) {
                                                    },
                                                    error: function (result) {
                                                        alert("Error occurred in update control log to PCE");
                                                    }
                                                });
                                            }
                                        }
                                    },
                                    No: {
                                        label: $scope.Labels.CntrlNo
                                    }
                                }
                            });
                        }
                    }
                    else {
                        bootbox.dialog({
                            message: "Error occurred while connecting service from ISM",
                            title: "Warning",
                            buttons: {
                                Yes: {
                                    label: "Ok",
                                    callback: function () {
                                    }
                                }
                            }
                        });
                    }
                },
                error: function (result) {
                    alert("Error occurred while connecting service from ISM");
                }
            });
        }
        else {
            bootbox.dialog({
                message: $scope.Labels.MsgInvIntake,
                title: $scope.Labels.CntrlWarn,
                buttons: {
                    Yes: {
                        label: "Ok",
                        callback: function () {
                        }
                    }
                }
            });
        }
    }


    $scope.ControlLogViewInvoice = function () {
        var params = { "selectedControlLogId": selectedControlLogId };
        commonLssService.setPopupParameters(params);
        //var _url = returnAppUrl(true) + "?popup=/Admin/ControlLogMaintenanace/ControlLogViewInvoice/" + selectedControlLogId;
        var _url = returnAppUrl(true) + "/Views/Admin/ControlLogMaintenanace/ControlLogViewInvoice.html?popup=true";
        //showInModalWindow($("#dialogViewInvoice"), $scope.Labels.MenuViewInvoice, _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
        commonLssService.showInModalWindow($("#dialogViewInvoice"), $scope.dialogViewInvoice, $scope.Labels.MenuViewInvoice, _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
    }


    $scope.SearchControlLog = function () {
        $scope.ControlLogMaintGridOptions.dataSource.page(1);

        if (FilterCriteriaValidator.validate()) {
            var grid = $("#ControlLogMaintGrid").data("kendoGrid");
            grid.dataSource.read();
        }
    }

    $scope.ClearSerachFilter = function () {
        $("#SubmitDTFrom").val('');
        $("#SubmitDTTo").val('');
        $("#txtControlLog").val('');
        $("#txtSubmitter").val('');
        FilterCriteriaValidator.validate();
    }


    $("#SubmitDTFrom").kendoDatePicker({
        format: "MM/dd/yyyy",
        change: onDateChange

    });

    $("#SubmitDTTo").kendoDatePicker({
        format: "MM/dd/yyyy",
        change: onDateChange
    });

    function onDateChange() {
        $("#txtControlLog").val('');
        $("#txtSubmitter").val('');

    }
    $scope.ControlLogIDChange = function () {
        $("#SubmitDTFrom").val('');
        $("#SubmitDTTo").val('');
        $("#txtSubmitter").val('');
    }

    $scope.SubmitterValChange = function () {
        $("#SubmitDTFrom").val('');
        $("#SubmitDTTo").val('');
        $("#txtControlLog").val('');
    }


    var FilterCriteriaValidator = $("#FilterDiv").kendoValidator({
        rules: {
            FromDateRule: function (input) {

                var isValid = true;
                if (input.is("[name=SubmitDTFrom]")) {
                    if (kendo.parseDate(input.val(), "MM/dd/yyyy") == null && input.val() != '')
                        isValid = false;
                }
                return isValid;
            },
            ToDateRule: function (input) {

                var isValid = true;
                if (input.is("[name=SubmitDTTo]")) {
                    if (kendo.parseDate(input.val(), "MM/dd/yyyy") == null && input.val() != '')
                        isValid = false;
                }
                return isValid;
            },
            DateRangeRule: function (input) {
              
                var isValid = true;
                var DateFromVal = $('#SubmitDTFrom').val();
                var DateToVal = $('#SubmitDTTo').val();
                if (input.is("[name=SubmitDTTo]")) {
                   
                    if (new Date($filter('date')($('#SubmitDTFrom').val(), 'MM/dd/yyyy')) > new Date($filter('date')($('#SubmitDTTo').val(), 'MM/dd/yyyy'))) {
                        isValid = false;
                    }
                }

                return isValid;
            },

        },
        messages: {
            FromDateRule: $scope.Labels.MsgValidDate,
            ToDateRule: $scope.Labels.MsgValidDate,
            DateRangeRule: $scope.Labels.MsgValidDateRange,
            }

    }).data("kendoValidator");
    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {             
                $.each(data.filters, function (field, fValue) {
                    var fieldName = $scope.GetGridFieldName(fValue['field']);
                    if (data.filters[0].field == "SubmittedDate") {
                        data.filters[0].value = kendo.toString(kendo.parseDate(data.filters[0].value, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                    }
                    gridFilter.push({ field: fieldName, operators: fValue['operator'], value: fValue['value'] })
                });
                return gridFilter;
            }
        }
        return null;
    };

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case "Phase":
                return "phase";
            case "ControlLogId":
                return "control_log_id";
            case "SubmittedDate":
                return "RECEIPT_DTM";
            case "SubmittedBy":
                return "submitted_by";
            case "SubmittedByCompany":
                return "company_name";
            case "InvoiceFileName":
                return "invoice_text_file_name";
            case "InvoiceNo":
                return "firm_invoice_no";
            case "LawFirm":
                return "law_firm";
            case "MatterId":
                return "c.matter_id";
            case "MatterName":
                return "matter_name";
            case "OriginalInvAmt":
                return "original_invoice_amt";
        }
    };
    $scope.adjustGridWidth = function () {
        var grid = $("#ControlLogMaintGrid").data("kendoGrid");

        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
    };
    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        $scope.adjustGridWidth();
    }

    $scope.toggleFilter = function () {
        $("#wrapper").toggleClass("toggled");
        $scope.adjustGridWidth();
    }
}]);
