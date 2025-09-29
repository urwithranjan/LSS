lssMvcApp.controllerProvider.register("ApprovalMaintenanceCtrl", ['$scope', '$compile', '$filter', 'commonLssService', 'lssAPIFactory', '$timeout', function ($scope, $compile, $filter, commonLssService, lssAPIFactory, $timeout) {
    updateTokens();
    commonLssService.setTitle("Approval Maintenance");

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = commonLssService.getCurrentLabels();
    var preventAction = false;
    var multiApprovalPreventAction = false;
    var profileData = localStorageService.get("userProfileData");

    var selectedtab;
    var collapseTab;
    $scope.ApprovalProcessInd = 0;

    lssAPIFactory.lssAPIConnect('GET', getApprovalMaintProcessIndAPI, {}).success(function (data) {
        $scope.ApprovalProcessInd = data;

        switch ($scope.ApprovalProcessInd) {
            case 0:
                bootbox.alert({ message: $scope.Labels.UseApprovalProcessIsZero, title: $scope.Labels.LegalSolutionsSuite });
            case 1:
                LoadBasicApprovalMaintenance();
                break;
            case 2:
            case 3:
                LoadChainApprovalMaintenance();
                break;
        }
    });

    function LoadBasicApprovalMaintenance() {
        $scope.displayBasicApproval = true;
    }

    $.ajax({
        url: getApprovalDivisionsAPI,
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            $scope.DivisionDataSourceNew = jQuery.extend([], result);
        },
        error: function (result) {
        }
    });

    $.ajax({
        url: getApprovalApproversAPI,
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            $scope.ApproversDataSourceForNew = jQuery.extend([], result);
        },
        error: function (result) {
        }
    });

    $scope.ApprovalAmountsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Approval Maintenance Grid Export', 'ApprovalAmountsGrid'));// load Report
    $scope.ApprovalAmountsGridOptions.pageable.pageSize = 100;

    $scope.ApprovalAmountsDataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getApprovalAmountsAPI,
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
        pageSize: $scope.ApprovalAmountsGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "ApproverId",
                fields: {
                    ApproverId: { type: "number" },
                    Approver: { type: "string" },
                    DivisionId: { type: "number" },
                    CompanyName: { type: "string" },
                    EffectiveFromDate: { type: "date", format: "{0:MM/dd/yyyy}", validation: { date: { message: "Effective From Date is not valid date" }, required: { message: "Effective From Date is Required" } } },
                    EffectiveToDate: { type: "date", format: "{0:MM/dd/yyyy}", defaultValue: new Date("12/31/2049"), validation: { date: { message: "Effective To Date is not valid date" }, required: { message: "Effective To Date is Required" } }, },
                    DefaultApprovalAmount: { type: "number", validation: { required: { message: "Amount is Required" } }, },
                    PayRedLockInd: { type: "string" }
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
            ApprovalAmountsGridProgressStartLoading();
        },

        requestEnd: ApprovalAmountsGridProgressStopLoading,
    });

    function ApprovalAmountsGridProgressStopLoading() {
        $timeout(function () {
            var gridElement = $("#ApprovalAmountsGrid");
            kendo.ui.progress(gridElement, false);
        }, 500);
    };

    function ApprovalAmountsGridProgressStartLoading() {
        var gridElement = $("#ApprovalAmountsGrid");
        kendo.ui.progress(gridElement, true);
    };

    $scope.ApprovalAmountsGridOptions.columns = [
        {
            field: "Approver", title: $scope.Labels.ColumnApprover, editor: approverEditor, filterable: {
                operators: {
                    string: {
                        contains: "Contains",
                        doesnotcontain: "Does not contain",
                        eq: "Is equal to",
                        neq: "Is not equal to",
                        startswith: "Starts with",                        
                        endswith: "Ends with",
                        isnull: "Is null",
                        isnotnull: "Is not null",
                        isempty: "Is empty",
                        isnotempty: "Is not empty"
                    }
                }
            }
        },
        {
            field: "CompanyName", title: $scope.Labels.ColumnDivision, editor: divisionEditor, filterable: {
                operators: {
                    string: {
                        contains: "Contains",
                        doesnotcontain: "Does not contain",
                        eq: "Is equal to",
                        neq: "Is not equal to",
                        startswith: "Starts with",                        
                        endswith: "Ends with",
                        isnull: "Is null",
                        isnotnull: "Is not null",
                        isempty: "Is empty",
                        isnotempty: "Is not empty"
                    }
                }
            }
        },
        { field: "EffectiveFromDate", format: "{0:MM/dd/yyyy}", title: $scope.Labels.ColumnEffectiveDateFrom },
        { field: "EffectiveToDate", format: "{0:MM/dd/yyyy}", title: $scope.Labels.ColumnEffectiveDateTo },
        { field: "DefaultApprovalAmount", title: $scope.Labels.ColumnDefaultApprovalAmount, format: "{0:n2}",attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
        {
            field: "PayRedLockInd", title: $scope.Labels.ColumnPayRedLockInd, editor:
                  "<label style='font-weight: 500 !important;' >Yes</label> <input name='PayRedLockIndRadio' type='radio' data-bind='checked:PayRedLockInd'  value='Y'> " +
                  "<label style='font-weight: 500 !important;'>No </label><input id='rd_PayRedLockIndRadio' name='PayRedLockIndRadio' type='radio' data-bind='checked:PayRedLockInd' checked value='N'>"
        },
        {
            command: [{
                name: "edit",
                text: { edit: " ", cancel: " ", update: " " },
                click: editApprovalAmount
            },
            {
                name: "Delete", text: "", imageClass: "k-icon k-delete",
                click: deleteApprovalAmount  //add a click event listener on the delete button
            }
            ]
        }
    ];
    $scope.ApprovalAmountsGridOptions.dataSource = $scope.ApprovalAmountsDataSource;
    $scope.ApprovalAmountsGridOptions.toolbar = [{ name: "create", text: "",imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.ApprovalAmountsGridOptions.autoBind = true;
    $scope.ApprovalAmountsGridOptions.editable = { mode: 'inline', confirmation: false };
    $scope.ApprovalAmountsGridOptions.saveChanges = function () {
       
        preventAction = false;
    };
    $scope.ApprovalAmountsGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.ApprovalAmountsGridOptions.edit = function (e) {
        preventAction = true;
        
        if (e.model.ApproverId == 0) {
            $('#rd_PayRedLockIndRadio').prop('checked', true);
        }        
        disableDateManualEdit();

        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) { 
            //Adding New
            e.preventDefault();
            preventAction = false;
            var dataItem = $scope.ApprovalAmountsGrid.dataItem($(e.currentTarget).closest("tr"));
            
            var approverId = isNaN(parseInt($("#ApproverCombo").val())) ? 0 : parseInt($("#ApproverCombo").val());
            var divisionId = isNaN(parseInt($("#DivisionCombo").val())) ? 0 : parseInt($("#DivisionCombo").val());

            var effectiveFromDate = new Date(dataItem.EffectiveFromDate);
            var effectiveToDate = new Date(dataItem.EffectiveToDate);

            $scope.origEffFromDt = "05/30/1924";
            //if (effectiveFromDate.toDateString() < new Date().toDateString()) {
            //if ($filter('date')(effectiveFromDate, 'yyyy/MM/dd') < $filter('date')(new Date(), 'yyyy/MM/dd')) {
            //    bootbox.alert({ message: $scope.Labels.MissingEntries + '<br><br>' + $scope.Labels.DateFromMustBeLaterThanToday, title: $scope.Labels.LegalSolutionsSuite });
            //    e.preventDefault();
            //    preventAction = true;
            //} else
            if ($filter('date')(effectiveFromDate, 'yyyy/MM/dd') > $filter('date')(effectiveToDate, 'yyyy/MM/dd')) {
                bootbox.alert({ message: $scope.Labels.MissingEntries + '<br><br>' + $scope.Labels.DateFromMustBeBeforeDateTo, title: $scope.Labels.LegalSolutionsSuite });
                e.preventDefault();
                preventAction = true;
                   // LSS-11885,LSS-11884 grid not loading after alert message
                $timeout(function () {
                    var gridElement = $("#ApprovalAmountsGrid");
                    kendo.ui.progress(gridElement, false);
                }, 500);
            } else {
                lssAPIFactory.lssAPIConnect('GET', getOverlappingApprovalAmountsAPI, {
                    approverId: approverId,
                    divisionId: divisionId,
                    origEffFromDt: $scope.origEffFromDt
                }).success(function (data) {

                    var foundOverlappingRecord = false;
                    for (var i = 0, len = data.length; i < len; i++) {
                        if ((effectiveFromDate <= new Date(data[i].EffectiveToDate)) && (effectiveToDate >= new Date(data[i].EffectiveFromDate))) {
                            foundOverlappingRecord = true;
                            bootbox.alert({ message: kendo.format($scope.Labels.DateRangeError, data[i].Approver, data[i].CompanyName), title: $scope.Labels.InvalidApprovalAmountRecord });
                              // LSS-11885,LSS-11884 grid not loading after alert message
                            $timeout(function () {
                                var gridElement = $("#ApprovalAmountsGrid");
                                kendo.ui.progress(gridElement, false);
                            }, 500);
                            break;
                        }
                    }

                    if (!foundOverlappingRecord) {
                        var payredlock = dataItem.PayRedLockInd == "" ? "N" : dataItem.PayRedLockInd;
                        $.ajax({
                            url: updateAPIURLWithData(insertApprovalAmountAPI, {
                                approverId: approverId,
                                divisionId: divisionId,
                                effectiveFromDt: getFormattedDate(dataItem.EffectiveFromDate),
                                effectiveToDt: getFormattedDate(dataItem.EffectiveToDate),
                                defaultApprovalAmt: dataItem.DefaultApprovalAmount,
                                payRedLockInd: payredlock
                            }),
                            type: 'POST',
                            success: function (data, textStatus, xhr) {
                                $scope.previousApprover = 0;
                                $scope.previousDivisionId = 0;
                                $('#ApprovalAmountsGrid').data('kendoGrid').dataSource.read();
                            },
                            error: function (data, textStatus, xhr) {
                            }
                        });
                    }
                });
            }
        });
    }

    

    function LoadChainApprovalMaintenance() {
        $scope.displayBasicApproval = false;
        $scope.displayMultilevelApproval = true;
        lssAPIFactory.lssAPIConnect('GET', getApprovalRuleStructuresAPI, {})
            .success(function (data) {
                $scope.ApprovalRuleStructures = data;
            });
    }

    $.ajax({
        url: getApprovalSupportDataAPI,
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            result.Approvers.unshift({ "EmployeeId": 0, "Approver": "Please Select" });
            $scope.ChainApproversDataSource = jQuery.extend([], result.Approvers);
            $scope.ChainApproverTypesDataSource = jQuery.extend([], result.ApproverTypes);
        },
        error: function (result) {
        }
    });

    $(document).ready(function () {
        $scope.panelBarOptions = {
            select: onSelect,
            activate: onActivate
        };
    });

    function onActivate(e) {

        var ruleId = e.item.id.substr(3);

        $scope.firstKeyCtrl = $("#firstFor_" + ruleId).data("kendoComboBox");
        $scope.secondKeyCtrl = $("#secondFor_" + ruleId).data("kendoComboBox");


        if ($scope.firstKeyCtrl) {
            $scope.firstKeyCtrl.bind('change', function (e) {
                
                var grid = $(e.sender.element[0]).closest('.panelItems').find('.k-grid').data('kendoGrid');

                var idVal1 = $scope.firstKeyCtrl.value();
                var idVal2 = $scope.secondKeyCtrl.value();
                var ruleStructure = [];
                for (var i = 0; i < $scope.ApprovalRuleStructures.length; i++) {
                    if ($scope.ApprovalRuleStructures[i].ApprovalRuleId == ruleId)
                    {
                        ruleStructure = $scope.ApprovalRuleStructures[i];
                        break;
                    }
                }
                //var ruleStructure = $scope.ApprovalRuleStructures.find(x => x.ApprovalRuleId == ruleId);

                if ((!ruleStructure.SecondKeyCode) || (idVal2)) {
                    grid.setOptions($scope.ApprovalsOptions(ruleId, idVal1, idVal2));
                }
            });
        }

        if ($scope.secondKeyCtrl) {
            $scope.secondKeyCtrl.bind('change', function (e) {

                var grid = $(e.sender.element[0]).closest('.panelItems').find('.k-grid').data('kendoGrid');
                var ruleId = grid.element[0].id;
                var idVal1 = $scope.firstKeyCtrl.value();
                var idVal2 = $scope.secondKeyCtrl.value();

                if (idVal1) {
                    grid.setOptions($scope.ApprovalsOptions(ruleId, idVal1, idVal2));
                }
            });
        }
    }

    function onSelect(e) {
        selectedtab = "ul" + (e.item.id);
        if (collapseTab !== selectedtab) {
//  Data is created dynamically as its was hardcoded before. its done due to different data value in cloud environment.
            var arr = [];
             for(var a =0; a<$scope.ApprovalRuleStructures.length;a++)
             {
                 arr.push("ulPnl"+$scope.ApprovalRuleStructures[a].ApprovalRuleId);
             }
            var data = arr.join(',');
            var dt = data.split(",");
            for (var i = 0; i < 4; i++) {
                if (dt[i] !== selectedtab) {
                    $("#" + dt[i]).data("kendoPanelBar").collapse($("li", $("#" + dt[i]).data("kendoPanelBar").element), false);
                }
            }
        }
        collapseTab = selectedtab;
    }

    $scope.ApprovalsOptions = function (ruleId, idVal1, idVal2) {
        var options = jQuery.extend({}, commonLssService.lssGridConfig('LSS Approvals Grid', ruleId));
        options.pageable.pageSize = 10;
        options.gridId = ruleId;

        options.dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getApprovalChainAPI,
                        dataType: "json",
                        data: {
                            ruleId: ruleId,
                            idValue1: idVal1,
                            idValue2: idVal2,
                            idValue3: '',
                            idValue4: '',
                            idValue5: ''
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (ruleId == "7")
                                $("#outerDiv_7").css("display", "block");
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
                        ApprovalChainKeyId: { type: "number" },
                        ApproverEmployeeId: { type: "number" },
                        ApproverName: { type: "string" },
                        ApprovalTypeId: { type: "number" },
                        ApprovalTypeDesc: { type: "string" },
                        ApproverMinValue: { type: "number" },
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
            { field: "ApprovalTypeDesc", title: $scope.Labels.ColumnApproverType, editor: chainApproverTypeEditor },
            { field: "ApproverName", title: $scope.Labels.ColumnApproverName, editor: chainApproverEditor },
            { field: "ApproverMaxValue", title: $scope.Labels.ColumnMaxApprovalAmount },
            { field: "ApproverProxyName", title: $scope.Labels.ColumnApproverProxy, editor: chainApproverProxyEditor },
            { field: "NextApproverName", title: $scope.Labels.ColumnNextApprover, editor: chainNextApproverEditor },
            { field: "ReStartDate", format: "{0:MM/dd/yyyy}",  title: $scope.Labels.ColumnStartDate, width: "18%" },
            { field: "ReEndDate", format: "{0:MM/dd/yyyy}",  title: $scope.Labels.ColumnEndDate, width: "12%" },
            { field: "ExpireInd", title: $scope.Labels.ColumnEndDate, hidden: true },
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

        options.toolbar = [{ name: "create", text: $scope.Labels.AddApproval }];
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
                var idVal1 = '';
                var idVal2 = '';

                var grid = $(e.target).closest('.k-grid').data('kendoGrid');
                var dataItem = grid.dataItem($(e.currentTarget).closest("tr"));
                var ruleId = grid.element[0].id;

                var approverId = parseInt($("#ChainApproverCombo").val());
                var proxyApproverId = parseInt($("#ChainApproverProxyCombo").val());
                var nextApproverId = parseInt($("#ChainNextApproverCombo").val());
                var approverTypeId = parseInt($("#ChainApproverTypeCombo").val());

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
                if (!approverTypeId) {
                    missingEntries += $scope.Labels.ApprovalTypeRequired + '<br>';
                }
                if (!approverId) {
                    missingEntries += $scope.Labels.ApproverRequired + '<br>';
                }
                if (dataItem.ApproverMaxValue == 0) {
                    missingEntries += $scope.Labels.MaxApprovalAmtGreaterThanZero + '<br>';
                }

                var ruleStructure = [];
                for (var i = 0; i < $scope.ApprovalRuleStructures.length; i++) {
                    if ($scope.ApprovalRuleStructures[i].ApprovalRuleId == ruleId) {
                        ruleStructure = $scope.ApprovalRuleStructures[i];
                        break;
                    }
                }

                //var ruleStructure = $scope.ApprovalRuleStructures.find(x => x.ApprovalRuleId == ruleId);

                if (ruleStructure.FirstKeyCode) {
                    idVal1 = $("#firstFor_" + ruleId).val();
                    if (!idVal1) {
                        if (ruleStructure.FirstKeyCode.ApprovalKeyCode == 'LOB') {
                            missingEntries += $scope.Labels.MustChooseValueForLineOfBusiness + '<br>';
                        } else if (ruleStructure.FirstKeyCode.ApprovalKeyCode == 'DIV') {
                            missingEntries += $scope.Labels.MustChooseValueForDivision + '<br>';
                        }
                    }
                }

                if (ruleStructure.SecondKeyCode) {
                    idVal2 = $("#secondFor_" + ruleId).val();
                    if (!idVal2) {
                        if (ruleStructure.SecondKeyCode.ApprovalKeyCode == 'LOB') {
                            missingEntries += $scope.Labels.MustChooseValueForLineOfBusiness + '<br>';
                        } else if (ruleStructure.SecondKeyCode.ApprovalKeyCode == 'DIV') {
                            missingEntries += $scope.Labels.MustChooseValueForDivision + '<br>';
                        }
                    }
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


                //if ($filter('date')(dataItem.ReStartDate, 'yyyy/MM/dd') < $filter('date')(new Date(), 'yyyy/MM/dd')) {
                //    missingEntries = missingEntries + $scope.Labels.StartDateValMessage + '<br>';
                //}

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
                        url: updateAPIURLWithData(insertApprovalChainKeyAPI, {
                            ruleId: ruleId,
                            idValue1: idVal1,
                            idValue2: idVal2,
                            idValue3: '',
                            idValue4: '',
                            idValue5: '',
                            employeeId: profileData.EmployeeId
                        }),
                        type: 'POST',
                        success: function (data, textStatus, xhr) {
                            $.ajax({
                                url: updateAPIURLWithData(saveApproverOnApprovalChainAPI, {
                                    approvalChainId: -1,
                                    approvalChainKeyId: data,
                                    approverEmployeeId: approverId,
                                    approvalTypeId: approverTypeId,
                                    minAmount: 0,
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

                                    grid.setOptions($scope.ApprovalsOptions(ruleId, idVal1, idVal2));
                                },
                                error: function (data, textStatus, xhr) {
                                }
                            });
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
            var idVal1 = '';
            var idVal2 = '';

            var grid = $(e.target).closest('.k-grid').data('kendoGrid');
            var dataItem = grid.dataItem($(e.currentTarget).closest("tr"));
            var ruleId = grid.element[0].id;

            var approverId = parseInt($("#ChainApproverCombo").val());
            var proxyApproverId = parseInt($("#ChainApproverProxyCombo").val());
            var nextApproverId = parseInt($("#ChainNextApproverCombo").val());
            var approverTypeId = parseInt($("#ChainApproverTypeCombo").val());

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
            if (!approverTypeId) {
                missingEntries += $scope.Labels.ApprovalTypeRequired + '<br>';
            }
            if (!approverId) {
                missingEntries += $scope.Labels.ApproverRequired + '<br>';
            }
            if (dataItem.ApproverMaxValue == 0) {
                missingEntries += $scope.Labels.MaxApprovalAmtGreaterThanZero + '<br>';
            }

            var ruleStructure = [];
            for (var i = 0; i < $scope.ApprovalRuleStructures.length; i++) {
                if ($scope.ApprovalRuleStructures[i].ApprovalRuleId == ruleId) {
                    ruleStructure = $scope.ApprovalRuleStructures[i];
                    break;
                }
            }

            //var ruleStructure = $scope.ApprovalRuleStructures.find(x => x.ApprovalRuleId == ruleId);

            if (ruleStructure.FirstKeyCode) {
                idVal1 = $("#firstFor_" + ruleId).val();
                if (!idVal1) {
                    if (ruleStructure.FirstKeyCode.ApprovalKeyCode == 'LOB') {
                        missingEntries += $scope.Labels.MustChooseValueForLineOfBusiness + '<br>';
                    } else if (ruleStructure.FirstKeyCode.ApprovalKeyCode == 'DIV') {
                        missingEntries += $scope.Labels.MustChooseValueForDivision + '<br>';
                    }
                }
            }

            if (ruleStructure.SecondKeyCode) {
                idVal2 = $("#secondFor_" + ruleId).val();
                if (!idVal2) {
                    if (ruleStructure.SecondKeyCode.ApprovalKeyCode == 'LOB') {
                        missingEntries += $scope.Labels.MustChooseValueForLineOfBusiness + '<br>';
                    } else if (ruleStructure.SecondKeyCode.ApprovalKeyCode == 'DIV') {
                        missingEntries += $scope.Labels.MustChooseValueForDivision + '<br>';
                    }
                }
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


            //if ($filter('date')(dataItem.ReStartDate, 'yyyy/MM/dd') < $filter('date')(new Date(), 'yyyy/MM/dd')) {
            //    missingEntries = missingEntries + $scope.Labels.StartDateValMessage + '<br>';
            //}

            if ($filter('date')(dataItem.ReStartDate, 'yyyy/MM/dd') > $filter('date')(dataItem.ReEndDate, 'yyyy/MM/dd')) {
                missingEntries = missingEntries + $scope.Labels.StartEndDateValMessage + '<br>';
            }

            if (missingEntries != '') {
                if(dataItem.dirty)
                    bootbox.alert({ message: $scope.Labels.MissingEntries + '<br><br>' + missingEntries, title: $scope.Labels.LegalSolutionsSuite });
                e.preventDefault();
                multiApprovalPreventAction = true;
            }
            else {
                $.ajax({
                    url: updateAPIURLWithData(saveApproverOnApprovalChainAPI, {
                        approvalChainId: dataItem.ApprovalChainId,
                        approvalChainKeyId: dataItem.ApprovalChainKeyId,
                        approverEmployeeId: approverId,
                        approvalTypeId: approverTypeId,
                        minAmount: 0,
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

                        grid.setOptions($scope.ApprovalsOptions(ruleId, idVal1, idVal2));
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
                        var keys = dataItem.ApproverId + '~' + dataItem.DivisionId + '~' + dataItem.EffectiveFromDate;
                        $.ajax({
                            url: updateAPIURLWithData(deleteApproverOnApprovalChainAPI, {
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

    function chainApproverTypeEditor(container, options) {
        $scope.chainApproverType = options.model.ApprovalTypeId;
        $('<input id="ChainApproverTypeCombo" name="' + options.field + '" data-text-field="ApproverTypeDesc" data-value-field="ApproverTypeId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.ChainApproverTypesDataSource
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#ChainApproverTypeCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.ApproverTypeId === $scope.chainApproverType;
                        });
                    });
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

    function editApprovalAmount(e) {
        preventAction = true;
        var dataItem = $scope.ApprovalAmountsGrid.dataItem($('.k-grid-update').closest("tr"));
        $scope.origEffFromDt = dataItem.EffectiveFromDate;

        disableDateManualEdit();

        $('#ApproverCombo').data('kendoDropDownList').enable(false);
        $('#DivisionCombo').data('kendoDropDownList').enable(false);

        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) {
            //Adding New
            e.preventDefault();
            preventAction = false;
            var dataItem = $scope.ApprovalAmountsGrid.dataItem($(e.currentTarget).closest("tr"));

            var approverId = isNaN(parseInt($("#ApproverCombo").val())) ? 0 : parseInt($("#ApproverCombo").val());
            var divisionId = isNaN(parseInt($("#DivisionCombo").val())) ? 0 : parseInt($("#DivisionCombo").val());

            dataItem.dirty = true;
            var effectiveFromDate = new Date(dataItem.EffectiveFromDate);
            var effectiveToDate = new Date(dataItem.EffectiveToDate);
            //if (Date.parse(effectiveFromDate,"MM/dd/yyyy") < Date.parse(new Date(),"MM/dd/yyyy")) {
            //if ($filter('date')(effectiveFromDate, 'yyyy/MM/dd') < $filter('date')(new Date(), 'yyyy/MM/dd')) {
            //    bootbox.alert({ message: $scope.Labels.MissingEntries + '<br><br>' + $scope.Labels.DateFromMustBeLaterThanToday, title: $scope.Labels.LegalSolutionsSuite });
            //    e.preventDefault();
            //    preventAction = true;
            //} else
            if (effectiveFromDate > effectiveToDate) {
                bootbox.alert({ message: $scope.Labels.MissingEntries + '<br><br>' + $scope.Labels.DateFromMustBeBeforeDateTo, title: $scope.Labels.LegalSolutionsSuite });
                e.preventDefault();
                preventAction = true;
               // LSS-11885,LSS-11884 grid not loading after alert message
                $timeout(function () {
                    var gridElement = $("#ApprovalAmountsGrid");
                    kendo.ui.progress(gridElement, false);
                }, 500);
            } else {
                lssAPIFactory.lssAPIConnect('GET', getOverlappingApprovalAmountsAPI, {
                    approverId: approverId,
                    divisionId: divisionId,
                    origEffFromDt: getFormattedDate($scope.origEffFromDt)
                }).success(function (data) {
                    var foundOverlappingRecord = false;
                    for (var i = 0, len = data.length; i < len; i++) {
                        if ((effectiveFromDate <= new Date(data[i].EffectiveToDate)) && (effectiveToDate >= new Date(data[i].EffectiveFromDate))) {
                            foundOverlappingRecord = true;
                            bootbox.alert({ message: kendo.format($scope.Labels.DateRangeError, data[i].Approver, data[i].CompanyName), title: $scope.Labels.InvalidApprovalAmountRecord });
                             // LSS-11885,LSS-11884 grid not loading after alert message
                            $timeout(function () {
                                var gridElement = $("#ApprovalAmountsGrid");
                                kendo.ui.progress(gridElement, false);
                            }, 500);
                            break;
                        }
                    }

                    if (!foundOverlappingRecord) {
                        $.ajax({
                            url: updateAPIURLWithData(updateApprovalAmountAPI, {
                                approverId: approverId,
                                divisionId: divisionId,
                                origEffFromDt: getFormattedDate($scope.origEffFromDt),
                                effectiveFromDt: getFormattedDate(dataItem.EffectiveFromDate),
                                effectiveToDt: getFormattedDate(dataItem.EffectiveToDate),
                                defaultApprovalAmt: dataItem.DefaultApprovalAmount,
                                payRedLockInd: dataItem.PayRedLockInd
                            }),
                            type: 'PUT',
                            success: function (data, textStatus, xhr) {
                                $scope.previousApprover = 0;
                                $scope.previousDivisionId = 0;
                                $('#ApprovalAmountsGrid').data('kendoGrid').dataSource.read();
                            },
                            error: function (data, textStatus, xhr) {
                            }
                        });
                    }
                });
            }
        });
    }

    function deleteApprovalAmount(e) {
        if (e) {
            e.preventDefault();
        }
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: kendo.format($scope.Labels.DeleteApprovalAmountAlert, dataItem.Approver, dataItem.CompanyName),
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.LabelsCommon.Yes,
                    callback: function () {
                        var keys = dataItem.ApproverId + '~' + dataItem.DivisionId + '~' + getFormattedDate(dataItem.EffectiveFromDate);
                        $.ajax({
                            url: updateAPIURLWithData(deleteApprovalAmountAPI, {
                                keys: keys
                            }),
                            type: 'DELETE',
                            success: function (data, textStatus, xhr) {
                                $('#ApprovalAmountsGrid').data('kendoGrid').dataSource.read();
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

    function divisionEditor(container, options) {
        $scope.previousDivisionId = options.model.DivisionId;
        $('<input id="DivisionCombo" name="' + options.field + '" data-text-field="Division" data-value-field="DivisionID" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.DivisionDataSourceNew
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#DivisionCombo').data('kendoDropDownList').select(function (dataItem) {
                            if ($scope.previousDivisionId == 0)
                                return dataItem.DivisionID = $scope.DivisionDataSourceNew[0].DivisionID;
                            else
                                return dataItem.DivisionID === $scope.previousDivisionId;
                        });
                    });
                }
            });
    }

    function approverEditor(container, options) {
        $scope.previousApprover = options.model.ApproverId;
        $('<input id="ApproverCombo" name="' + options.field + '" data-text-field="Approver" data-value-field="EmployeeId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.ApproversDataSourceForNew
                },
                requestEnd: function (e) {
                    e.response.unshift({
                        Approver: " ", EmployeeId: '0'
                    });
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#ApproverCombo').data('kendoDropDownList').select(function (dataItem) {
                            if ($scope.previousApprover == 0)
                                return $scope.ApproversDataSourceForNew[0].EmployeeId;
                            else 
                                return dataItem.EmployeeId === $scope.previousApprover;
                        });
                    });
                }
            });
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
