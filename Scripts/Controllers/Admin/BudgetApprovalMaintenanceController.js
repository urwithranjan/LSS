lssMvcApp.controllerProvider.register("BudgetApprovalMaintenanceCtrl", ['$scope', '$compile', '$filter', 'commonLssService', 'lssAPIFactory', function ($scope, $compile, $filter, commonLssService, lssAPIFactory) {
    updateTokens();
    commonLssService.setTitle("Budget Approval Maintenance");
    
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = commonLssService.getCurrentLabels();

    var multiApprovalPreventAction = false;
    var profileData = localStorageService.get("userProfileData");

    $.ajax({
        url: getBudgetApprovalSupportDataAPI,
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            result.Approvers.unshift({ "EmployeeId": 0, "Approver": "Please Select" });
            $scope.ChainApproversDataSource = jQuery.extend([], result.Approvers);
        },
        error: function (result) {
        }
    });

    $scope.BudgetApprovalsOptions = function () {        
        var options = jQuery.extend({}, commonLssService.lssGridConfig('LSS Budget Approvals Grid', 'BudgetApprovalsGrid'));
        options.pageable.pageSize = 10;

        options.dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getBudgetApprovalChainAPI,
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                create: function () { },
                update: function () { }
            },
            pageSize: options.pageable.pageSize,
            schema: {
                model: {
                    id: "ApprovalChainId",
                    fields: {
                        ApprovalChainId: { type: "number" },
                        ApproverEmployeeId: { type: "number" },
                        ApproverName: { type: "string" },
                        ApproverMaxValue: { type: "number", validation: { min: 0 } },
                        ApproverProxyId: { type: "number" },
                        ApproverProxyName: { type: "string" },
                        NextApproverId: { type: "number" },
                        NextApproverName: { type: "string" },
                        ReStartDate: {
                            type: "date", format: "{0:MM/dd/yyyy}", validation: { date: { message: "Start Date is not valid date" } }
                        },
                        ReEndDate: {
                            type: "date", format: "{0:MM/dd/yyyy}", defaultValue: new Date("12/31/2049"), validation: { date: { message: "End Date is not valid date" } }

                        },
                        ExpireInd: { type: "string" }
                    }
                }
            },
            requestStart: function (e) { //prevent grid navigation

                if (multiApprovalPreventAction) {
                    e.preventDefault();
                }
            }
        });

        options.columns = [
            { field: "ApproverName", title: $scope.Labels.ColumnApproverName, editor: chainApproverEditor },
            { field: "ApproverProxyName", title: $scope.Labels.ColumnApproverProxy, editor: chainApproverProxyEditor },
            { field: "NextApproverName", title: $scope.Labels.ColumnNextApprover, editor: chainNextApproverEditor },
            { field: "ApproverMaxValue", title: $scope.Labels.ColumnMaxApprovalAmount },
            { field: "ReStartDate", format: "{0:MM/dd/yyyy}", title: $scope.Labels.ColumnStartDate, width: "18%" },
            { field: "ReEndDate", format: "{0:MM/dd/yyyy}", title: $scope.Labels.ColumnEndDate, width: "12%" },
            {
                command: [{
                    name: "edit",
                    text: { edit: " ", cancel: " ", update: " " },
                    click: editChainApproval
                },
                {
                    name: "Delete", text: "", imageClass: "k-icon k-delete",
                    click: deleteApproverLine  //add a click event listener on the delete button
                }
                ], width: "8%"
            }
        ];

        options.toolbar = [{ name: "create", text: $scope.Labels.AddBudgetApproval }];
        options.autoBind = true;
        options.editable = { mode: 'inline', confirmation: false };

        options.dataBound = function (e) {
            // iterate the table rows and apply custom row and cell styling
            var rows = e.sender.tbody.children();
            for (var j = 0; j < rows.length; j++) {
                var row = $(rows[j]);
                var dataItem = e.sender.dataItem(row);
                if (dataItem.get("ExpireInd") == "Y")
                    row.addClass("BgColor");
            }
            var gridId = e.sender.options.gridId;
            setTimeout(function () {
                commonLssService.CheckGrid('LSS Approvals Grid', gridId);
            });
        }

        options.saveChanges = function () {
            multiApprovalPreventAction = false;
        };
        options.cancel = function (e) {
            multiApprovalPreventAction = false;
        }
        options.edit = function (e) {
            multiApprovalPreventAction = true;
            disableDateManualEdit();
            $('.k-grid-update').unbind('click');
            $('.k-grid-update').bind('click', function (e) {
                //Adding New
                e.preventDefault();
                multiApprovalPreventAction = false;
                var missingEntries = '';

                var grid = $(e.target).closest('.k-grid').data('kendoGrid');
                var dataItem = grid.dataItem($(e.currentTarget).closest("tr"));
                var ruleId = grid.element[0].id;

                var approverId = parseInt($("#ChainApproverCombo").val());
                var proxyApproverId = parseInt($("#ChainApproverProxyCombo").val());
                var nextApproverId = parseInt($("#ChainNextApproverCombo").val());

                if ($(".k-grid").find('.k-invalid').length > 0) {
                    e.preventDefault();
                    return;
                }

                if (!nextApproverId) {
                    nextApproverId = 0;
                }
                if (!proxyApproverId) {
                    proxyApproverId = 0;
                }
                if (!approverId) {
                    missingEntries += $scope.Labels.ApproverRequired + '<br>';
                }
                if (dataItem.ApproverMaxValue == 0) {
                    missingEntries += $scope.Labels.MaxApprovalAmtGreaterThanZero + '<br>';
                }

                //ApprovarChainValMsg = '';
                if ((approverId == proxyApproverId) && (approverId != 0)) {
                    missingEntries = missingEntries + $scope.Labels.ProxDupMessage + '<br>';
                }

                if ((approverId == nextApproverId) && (approverId != 0)) {
                    missingEntries = missingEntries + $scope.Labels.NextApprDup1Message + '<br>';
                }

                if ((proxyApproverId == nextApproverId) && (proxyApproverId != 0)) {
                    missingEntries = missingEntries + $scope.Labels.NextApprDupMessage + '<br>';
                }

                if ($filter('date')(dataItem.ReStartDate, 'yyyy/MM/dd') > $filter('date')(dataItem.ReEndDate, 'yyyy/MM/dd')) {
                    missingEntries = missingEntries + $scope.Labels.StartEndDateValMessage + '<br>';
                }

                if (missingEntries != '') {
                    bootbox.alert({ message: $scope.Labels.MissingEntries + '<br><br>' + missingEntries, title: $scope.Labels.LegalSolutionsSuite });
                    e.preventDefault();
                    multiApprovalPreventAction = true;
                }
                else {
                    $.ajax({
                        url: updateAPIURLWithData(saveBudgetApproverOnApprovalChainAPI, {
                            approvalChainId: -1,
                            approverEmployeeId: approverId,
                            maxAmount: dataItem.ApproverMaxValue,
                            proxyId: proxyApproverId,
                            nextApproverId: nextApproverId,
                            restartdate: getFormattedDate(dataItem.ReStartDate),
                            reenddate: getFormattedDate(dataItem.ReEndDate) === '' ? getFormattedDate(new Date("12/31/2049")) : getFormattedDate(dataItem.ReEndDate),
                            updatedBy: profileData.EmployeeId
                        }),
                        type: 'PUT',
                        success: function (data, textStatus, xhr) {
                            $scope.chainApprover = 0;
                            $scope.chainApproverProxy = 0;
                            $scope.chainNextApprover = 0;

                            grid.setOptions($scope.BudgetApprovalsOptions());
                        },
                        error: function (data, textStatus, xhr) {
                        }
                    });
                }
            });
        }

        return options;
    };

    function editChainApproval(e) {

        multiApprovalPreventAction = true;
        disableDateManualEdit();
        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) {

            e.preventDefault();
            multiApprovalPreventAction = false;
            var missingEntries = '';

            var grid = $(e.target).closest('.k-grid').data('kendoGrid');
            var dataItem = grid.dataItem($(e.currentTarget).closest("tr"));
            var ruleId = grid.element[0].id;

            var approverId = parseInt($("#ChainApproverCombo").val());
            var proxyApproverId = parseInt($("#ChainApproverProxyCombo").val());
            var nextApproverId = parseInt($("#ChainNextApproverCombo").val());

            if ($(".k-grid").find('.k-invalid').length > 0) {
                e.preventDefault();
                return;
            }

            if (!nextApproverId) {
                nextApproverId = 0;
            }
            if (!proxyApproverId) {
                proxyApproverId = 0;
            }
            if (!approverId) {
                missingEntries += $scope.Labels.ApproverRequired + '<br>';
            }
            if (dataItem.ApproverMaxValue == 0) {
                missingEntries += $scope.Labels.MaxApprovalAmtGreaterThanZero + '<br>';
            }

            if ((approverId == proxyApproverId) && (approverId != 0)) {
                missingEntries = missingEntries + $scope.Labels.ProxDupMessage + '<br>';
            }

            if ((approverId == nextApproverId) && (approverId != 0)) {
                missingEntries = missingEntries + $scope.Labels.NextApprDup1Message + '<br>';
            }

            if ((proxyApproverId == nextApproverId) && (nextApproverId != 0)) {
                missingEntries = missingEntries + $scope.Labels.NextApprDupMessage + '<br>';
            }

            if ($filter('date')(dataItem.ReStartDate, 'yyyy/MM/dd') > $filter('date')(dataItem.ReEndDate, 'yyyy/MM/dd')) {
                missingEntries = missingEntries + $scope.Labels.StartEndDateValMessage + '<br>';
            }

            if (missingEntries != '') {
                if (dataItem.dirty)
                    bootbox.alert({ message: $scope.Labels.MissingEntries + '<br><br>' + missingEntries, title: $scope.Labels.LegalSolutionsSuite });
                e.preventDefault();
                multiApprovalPreventAction = true;
            }
            else {
                $.ajax({
                    url: updateAPIURLWithData(saveBudgetApproverOnApprovalChainAPI, {
                        approvalChainId: dataItem.ApprovalChainId,
                        approverEmployeeId: approverId,
                        maxAmount: dataItem.ApproverMaxValue,
                        proxyId: proxyApproverId,
                        nextApproverId: nextApproverId,
                        restartdate: getFormattedDate(dataItem.ReStartDate),
                        reenddate: getFormattedDate(dataItem.ReEndDate) === '' ? getFormattedDate(new Date("12/31/2049")) : getFormattedDate(dataItem.ReEndDate),
                        updatedBy: profileData.EmployeeId
                    }),
                    type: 'PUT',
                    success: function (data, textStatus, xhr) {
                        $scope.chainApproverType = 0;
                        $scope.chainApprover = 0;
                        $scope.chainApproverProxy = 0;
                        $scope.chainNextApprover = 0;

                        grid.setOptions($scope.BudgetApprovalsOptions());
                    },
                    error: function (data, textStatus, xhr) {
                    }
                });
            }
        });
    }

    function deleteApproverLine(e) {
        if (e) {
            e.preventDefault();
        }
        var grid = $(e.target).closest('.k-grid').data('kendoGrid');
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteApproverLineAlert,
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.LabelsCommon.Yes,
                    callback: function () {
                        $.ajax({
                            url: updateAPIURLWithData(deleteBudgetApproverOnApprovalChainAPI, {
                                approvalChainId: dataItem.ApprovalChainId,
                                updatedBy: profileData.EmployeeId
                            }),
                            type: 'DELETE',
                            success: function (data, textStatus, xhr) {
                                grid.dataSource.read();
                            },
                            error: function (data, textStatus, xhr) {
                            }
                        });
                    }
                },
                No: {
                    label: $scope.LabelsCommon.No,
                    callback: function () {
                    }
                }
            }
        });
    }

    function chainApproverEditor(container, options) {
        $scope.chainApprover = options.model.ApproverEmployeeId;
        $('<input id="ChainApproverCombo" name="' + options.field + '" data-text-field="Approver" data-value-field="EmployeeId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.ChainApproversDataSource
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#ChainApproverCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.EmployeeId === $scope.chainApprover;
                        });
                    });
                }
            });
    }

    function chainApproverProxyEditor(container, options) {
        $scope.chainApproverProxy = options.model.ApproverProxyId;
        $('<input id="ChainApproverProxyCombo" name="' + options.field + '" data-text-field="Approver" data-value-field="EmployeeId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.ChainApproversDataSource
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#ChainApproverProxyCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.EmployeeId === $scope.chainApproverProxy;
                        });
                    });
                }
            });
    }

    function chainNextApproverEditor(container, options) {
        $scope.chainNextApprover = options.model.NextApproverId;
        $('<input id="ChainNextApproverCombo" name="' + options.field + '" data-text-field="Approver" data-value-field="EmployeeId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.ChainApproversDataSource
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#ChainNextApproverCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.EmployeeId === $scope.chainNextApprover;
                        });
                    });
                }
            });
    }

    function getFormattedDate(date) {
        if (date) {
            var year = date.getFullYear();
            var month = (1 + date.getMonth()).toString();
            month = month.length > 1 ? month : '0' + month;
            var day = date.getDate().toString();
            day = day.length > 1 ? day : '0' + day;
            return month + '/' + day + '/' + year;
        } else {
            return '';
        }
    }

    function disableDateManualEdit() {
        $("input[data-type*='date']").keypress(function (evt) {
            var keycode = evt.charCode || evt.keyCode;

            if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) { // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
                return true;
            } else {
                return false;
            }
        }).contextmenu(function (evt) {
            return false;
        });
    }
}]);
