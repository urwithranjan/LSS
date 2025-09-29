lssMvcApp.controllerProvider.register("AppealHomeCtrl", ['$scope', 'commonLssService', '$http', 'lssAPIFactory', function ($scope, commonLssService, $http, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Appeal Home");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmAppealHome) != 'undefined')
            confirmLeavePage(event, $scope.frmAppealHome.$dirty, commonLssService.getTarget())
    });

    // Get localization display values
    //$scope.Labels = GetScreenLocalizationLabels("AppealHome");
    //$scope.commanLabels = GetScreenLocalizationLabels("CommonLSS");
    $scope.setColumnsApp = true;
    $scope.setColumnsAppRvw = true;
    $scope.Labels = commonLssService.getCurrentLabels();
    var _envID = localStorageService.get("userProfileData").EnvId;
    var _employeeId = localStorageService.get("userProfileData").EmployeeId;
    var _companyId = localStorageService.get("userProfileData").CompanyId;
    var SearchInvoiceID = localStorageService.get("SearchInvoiceID")
    $scope.isGroupingShowed = true;
    $scope.ShowSearchIndicator = false;
    $scope.IsInvoiceSelected = false;
    $scope.DisableSearchButton = false;
    $scope.SearchClicked = false;
    $scope.SelectedInvoiceID = 0;
    $scope.PopupIndicator = "POPUP";
    $scope.SearchValue = '';
    $scope.showErrorMsg = false;
    if (typeof SearchInvoiceID !== "undefined" && SearchInvoiceID != null) {
        $scope.SearchClicked = true;
        $scope.SearchValue = SearchInvoiceID;
        $scope.SearchCriteria = "1";
        localStorageService.remove("SearchInvoiceID")

    }

    function DisableAllMenubarbuttons() {
        $('#btnAppealText12').css('opacity', '.5');
        $('#btnCancelAppealText12').css('opacity', '.5');
        $('#btnReleaseLock12').css('opacity', '.5');
        $('#lblSearchInvoiceText12').css('opacity', '1');
    }

    DisableAllMenubarbuttons();

    function EnableAllMenubarbuttons() {
        $('#btnAppealText12').css('opacity', '1');
        $('#btnCancelAppealText12').css('opacity', '1');
        $('#btnReleaseLock12').css('opacity', '1');
        $('#lblSearchInvoiceText12').css('opacity', '0.5');
    }


    $scope.AppealGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Appeal Grid Export', 'appealGrid'));
    $scope.AppealReviewGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Appeal Review Grid Export', 'appealReviewGrid'));
    $scope.AppealReviewGridOptions.autoBind = false;

    $scope.$watch('chkProcess', function (value) {        
        if ($scope.chkProcess === "A") {
            $scope.ShowAppealHomeGrid = true;
            $scope.IsInvoiceSearch = false;
            $scope.appealGrid = $("#appealGrid").data("kendoGrid");
            $scope.setColumnsApp = true;
            if ($scope.appealGrid !== undefined)
                $scope.appealGrid.dataSource.page(1);
        } else {
            $scope.ShowAppealHomeGrid = false;
            $scope.IsInvoiceSearch = true;
            $scope.ShowSearchIndicator = false;
            $scope.appealReviewGrid = $("#appealReviewGrid").data("kendoGrid");
            $scope.setColumnsAppRvw = true;
            if ($scope.appealReviewGrid !== undefined)
                $scope.appealReviewGrid.dataSource.page(1);
        }
    });

    $scope.gridData =
                   {
                       PageNumber: 1,
                       TotalRecordToFetch: $scope.AppealGridOptions.pageable.pageSize
                   };

    //Grid DataSource
    //$scope.gridDataSource = {
    $scope.AppealGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $scope.gridData.PageNumber = options.data.page;
                $scope.gridData.TotalRecordToFetch = parseInt(options.data.pageSize);
                if ($scope.SearchClicked === false) { //usual page load scenario.
                    $.ajax({
                        url: getInvoiceDataAPI,
                        dataType: "json",
                        type: 'POST',
                        contentType: "application/json",
                        data: JSON.stringify({
                            envId: _envID,
                            employeeId: _employeeId,
                            companyId: _companyId,
                            appealFlag: 0,
                            startRecord: $scope.gridData.PageNumber,
                            pageSize: $scope.gridData.TotalRecordToFetch,
                            component: "APL",
                            gridFilter: $scope.GetGridFilterData($("#appealGrid").data('kendoGrid').dataSource.filter())
                        }),
                        success: function (result) {
                            if (result !== null)
                                options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
                else if ($scope.SearchClicked === true) { //call search API with appropriate search values
                    var isValidInput = true; // TODO: Fix Input Validation                    
                    if (isValidInput === true) {
                        $.ajax({
                            url: searchInvoiceDataAPI,
                            type: 'POST',
                            contentType: "application/json",
                            data: JSON.stringify({
                                envId: _envID,
                                employeeId: _employeeId,
                                companyId: _companyId,
                                appealFlag: 0,
                                startRecord: $scope.gridData.PageNumber,
                                pageSize: $scope.gridData.TotalRecordToFetch,
                                searchCriteriaId: $scope.SearchCriteria,
                                searchValue: $scope.SearchValue,
                                gridFilter: $scope.GetGridFilterData($("#appealGrid").data('kendoGrid').dataSource.filter())
                            }),
                            dataType: "json",
                            success: function (result) {
                                if (result !== null)
                                    options.success(result);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
                if ($scope.setColumnsApp) {
                    commonLssService.SetColumnOrderFromCriteria('appealGrid');
                    $scope.setColumnsApp = false;
                }
            }
        },
        batch: true,
        serverPaging: true,
        serverFiltering: true,
        pageSize: $scope.AppealGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "InvoiceID",
                fields: {
                    InvoiceDate: { nullable: true, type: "date" },
                    ReceiptDate: { nullable: true, type: "date" },
                    NumberOfDaysInAppeal: { type: "number" },
                    OriginalAmount: { nullable: true, type: "number", format: "{0:n2}" },
                    MatterDesc: { nullable: true },
                    MatterID: { nullable: true, type: "string" },
                    InvoiceID: { nullable: true, type: "string" },
                    ClaimNumber: { nullable: true },
                    ClaimRepName: { nullable: true },
                    FirmInvoiceNumber: { nullable: true },
                    TotalLineItems: { nullable: true, type: "number" },
                    LineOfBusinessCode: { nullable: true },
                    TotalRows: { type: "number" }
                }
            },
            total: function (response) {
                if (response != '') {
                    var totalrows = response[0].TotalRows;
                    if (totalrows == 0)
                        return 0;
                    else
                        return totalrows;
                }
                else
                    return 0;
            }
        }
    });

    $scope.AppealReviewGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {                
                $scope.gridData.PageNumber = options.data.page;
                $scope.gridData.TotalRecordToFetch = parseInt(options.data.pageSize);
                $.ajax({
                    url: getinvoiceappealreviewAPI,
                    data: {
                        envId: _envID,
                        employeeId: _employeeId,
                        companyId: _companyId,
                        phaseCode: "IRE",
                        pageNumber: $scope.gridData.PageNumber,
                        pageSize: $scope.gridData.TotalRecordToFetch
                    },
                    dataType: "json", async: true,
                    cache: false,
                    success: function (result) {
                        if ($scope.setColumnsAppRvw) {
                            commonLssService.SetColumnOrderFromCriteria('appealReviewGrid');
                            $scope.setColumnsAppRvw = false;
                        }
                        options.success(result);
                    }
                });
            }
        },
        serverPaging: true,
        serverSorting: true,
        change: function () {            
        },
        pageSize: $scope.AppealReviewGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "InvoiceID",
                fields: {
                    InvoiceDate: { type: "date" },
                    ReceiptDate: { type: "date" },
                    MatterName: { type: "string" },
                    MatterID: { type: "number" },
                    InvoiceID: { type: "number" },
                    AdjFullName: { type: "string" },
                    Firm: { type: "string" },
                    FirmID: { type: "string" },
                    NoDays: { type: "number" },
                    AssignInd: { type: "string" },
                    CheckedOutName: { type: "string" },
                    Total: { type: "number" }
                }
            },

            total: function (response) {
                if (response.length == 0)
                    return 0;
                else
                    return response[0].Total;
            }
        }
    });

    $scope.AppealReviewGridOptions.columns = [
            {
                field: "InvoiceDate", title: $scope.Labels.grdColApplReviewDate, filterable: false, template: "#:kendo.toString(kendo.parseDate(InvoiceDate, 'MM/dd/yyyy'), 'MM/dd/yyyy')#", minScreenWidth: mobileWidth, attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                },
                width:"5%"
            },
            {
                field: "ReceiptDate", title: $scope.Labels.grdColApplReviewRec, filterable: false, template: "#:kendo.toString(kendo.parseDate(ReceiptDate, 'MM/dd/yyyy'), 'MM/dd/yyyy')#", attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                },
                width: "5%"
            },
            {
                field: "Amount", title: $scope.Labels.grdColApplReviewAmt, filterable: false, minScreenWidth: mobileWidth, format: "{0:n2}", attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                }, width: "5%"
            },
            { field: "MatterName", title: $scope.Labels.grdColApplReviewMatName, attributes: { "class": "hasTooltip" }, filterable: false, minScreenWidth: mobileWidth, width: '10%' },
            {
                field: "MatterID", title: $scope.Labels.grdColApplReviewMatID, filterable: false, attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                }, width: "4%"
            },
            {
                field: "InvoiceID", title: $scope.Labels.grdColApplReviewInvID, filterable: false, attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                }, width: "4%"
            },
            {
                field: "ClaimNo", title: $scope.Labels.grdColApplReviewClmNo, filterable: false, attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                },
                width: "7%"
            },
            { field: "AdjFullName", title: $scope.Labels.grdColApplReviewClmRp, filterable: false, minScreenWidth: mobileWidth, width: "7%" },
            { field: "Firm", title: $scope.Labels.grdColApplReviewFirm, hidden: true, filterable: false, minScreenWidth: mobileWidth, width: "10%" },
            {
                field: "FirmInvoiceNo", title: $scope.Labels.grdColApplReviewFirmInvNo, hidden: true, filterable: false, minScreenWidth: mobileWidth, attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                },
                width: "7%"
            },
            //{
            //    field: "NoDays", title: $scope.Labels.grdColApplReviewDays, template: '#if(NoDays > FirmReplyDays){#  <span style="color:red">#:NoDays#</span>    #}    else {# <span>#:NoDays#</span>    #} #', filterable: false, minScreenWidth: mobileWidth, attributes: {
            //        "class": "textalignright"
            //    },
            //    headerAttributes: {
            //        "class": "textalignright"
            //    }
            //},
            {
                field: "TotLineItems", title: $scope.Labels.grdColApplReviewTotLine, filterable: false, minScreenWidth: mobileWidth, width: '8%', attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                },
                width: "5%"
            },
            { field: "LineBussCode", title: $scope.Labels.grdColApplReviewLOB, filterable: false, width: '5%' },
            {
                field: "BaseAmount", title: $scope.Labels.grdColApplReviewBaseAmt, filterable: false, width: '5%', format: "{0:n2}", attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                }
            },
            { field: "CurrencyCd", hidden: true, title: $scope.Labels.grdColApplReviewCurr, filterable: false, minScreenWidth: mobileWidth, width: '4%' },

            { field: "MStatus", title: $scope.Labels.grdColApplReviewStatus, filterable: false, width: '7%' },

    ];

    $scope.GetGridFilterData = function (data) {
        if (data) {
            var gridFilter = [];

            var outPair = { logic: data.logic, filters: [] };
            $.each(data.filters, function (field, outFilterValue) {
                if (outFilterValue['field']) {
                    var fieldName = $scope.GetGridFieldName(outFilterValue['field']);
                    let filterValue = outFilterValue['value'];
                    if (fieldName.indexOf("_dt") > 0 || fieldName.indexOf("_DT") > 0) {
                        filterValue = kendo.toString(outFilterValue['value'], "d");
                    }
                    outPair.filters.push({ field: fieldName, operators: outFilterValue['operator'], value: filterValue })
                } else {
                    var inPair = { logic: outFilterValue['logic'], filters: [] };
                    $.each(outFilterValue['filters'], function (field, inFilterValue) {
                        var fieldName = $scope.GetGridFieldName(inFilterValue['field']);
                        inPair.filters.push({ field: fieldName, operators: inFilterValue['operator'], value: inFilterValue['value'] })
                    });
                    gridFilter.push(inPair);
                }
            });
            gridFilter.push(outPair);

            return gridFilter;
        }
        return null;
    }

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'InvoiceDate':
                return 'invoice_dt';
            case 'ReceiptDate':
                return 'receipt_dt';
            case 'OriginalAmount':
                return 'original_amt';
            case 'MatterDesc':
                return 'matter';
            case 'MatterID':
                return 'matter_id';
            case 'InvoiceID':
                return 'invoice_id';
            case 'ClaimNumber':
                return 'claim_number';
            case 'ClaimRepName':
                return 'claim_rep_name';
            case 'FirmInvoiceNumber':
                return 'firm_invoice_no';
            case 'TotalLineItems':
                return 'total_line_items';
            case 'LineOfBusinessCode':
                return 'line_of_business_cd';
        }
    }

    //Grid options'

    //$scope.AppealGridOptions.dataSource = $scope.gridDataSource;
    $scope.AppealGridOptions.autoBind = true;
    $scope.AppealGridOptions.selectable = true;
    $scope.AppealGridOptions.filterable = true;

    $scope.AppealGridOptions.columnResize = function (e) {
        var _appealHomeGrid = $("#appealGrid").data('kendoGrid');
        if (typeof e.column.resizable !== "undefined" && !e.column.resizable) {
            //TODO: should not allow lock/unlock indicator column to resize.
        }
    };

    //$scope.AppealGridOptions.columnReorder = function (e) {
    //    var _appealHomeGrid = $("#appealGrid").data('kendoGrid');
    //    if (typeof e.column.reorderable !== "undefined" && !e.column.reorderable) {
    //        // dont reorder first column. 
    //        if (e.oldIndex === 0 || (e.oldIndex > 0 && e.newIndex === 0)) {
    //            setTimeout(function () {
    //                _appealHomeGrid.reorderColumn(e.oldIndex, _appealHomeGrid.columns[e.newIndex]);
    //            }, 0);
    //        }
    //    }
    //    else if (typeof e.column.reorderable === "undefined" || e.column.reorderable) {
    //        // dont allow other columns to assign to first place.
    //        if (e.oldIndex > 0 && e.newIndex === 0) {
    //            setTimeout(function () {
    //                _appealHomeGrid.reorderColumn(e.oldIndex, _appealHomeGrid.columns[e.newIndex]);
    //            }, 0);
    //        }
    //    }
    //};


    $scope.AppealGridOptions.columns = [
        {
            template: '#if (LockedIndicator == "1") {#<a href="\\#" title="#:CheckedOutByEmployeeName#" onclick="return false;"><span class="k-icon k-i-lock"></span></a>#} else if (LockedIndicator == "2") {#<a href="\\#" title="#:CheckedOutByEmployeeName#" onclick="return false;"><span class="k-icon k-i-unlock"></span></a>#} if (ClaimStatus=="C") {#<a href="\\#" title="Closed For Payments" onclick="return false;"><img src="Content/images/appicons/RedLock1.gif"></a>#}# ',
            width: '20px',
            reorderable: false,
            resizable: false
        }, {
            field: "InvoiceDate",
            title: $scope.Labels.grdColInvoiceDate,
            format: "{0:MM/dd/yyyy}",
            width:"5%"
        }, {
            field: "ReceiptDate",
            title: $scope.Labels.grdColReceiptDate,
            format: "{0:MM/dd/yyyy}",
            width: "5%"
        },
        //{
        //    field: "NumberOfDaysInAppeal",
        //    title: "No of Days in Appeal",
        //    filterable: false
        //},
        {
            field: "OriginalAmount",
            title: $scope.Labels.grdColOriginalAmount,          
            format: "{0:n2}",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "5%"
        }, {
            field: "MatterDesc",
            title: $scope.Labels.grdColMatterName,
            width: "10%"
        }, {
            field: "MatterID",
            template: '<a href="##" ng-click="ShowMatterInfoPopup(#=MatterID#, #=FirmID#, $event)">#=MatterID#</a>',
            title: $scope.Labels.grdColMatterID,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "5%"
        }, {
            field: "InvoiceID",
            title: $scope.Labels.grdColInvoiceID,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "5%"
        }, {
            field: "ClaimNumber",
            title: $scope.Labels.grdColClaimNumber,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "7%"
        }, {
            field: "ClaimRepName",
            title: $scope.Labels.grdColClaimRepName,
            width: "7%"
        }, {
            field: "FirmID",
            title: $scope.Labels.grdColFirmID,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "7%",
            hidden: true
        }, {
            field: "FirmInvoiceNumber",
            title: $scope.Labels.grdColFirmInvoiceNumber,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "7%"
        }, {
            field: "TotalLineItems",
            title: $scope.Labels.grdColTotalLineItems,
            width: "5%"
        }, {
            field: "LineOfBusinessCode",
            title: $scope.Labels.grdColLineOfBusinessCode,
            width: "5%"
        }];

    $scope.AppealGridOptions.dataBound = function (e) {
        $('#appealGrid .k-pager-refresh').bind('click', function (event) {
            $scope.IsInvoiceSelected = false;
            DisableAllMenubarbuttons();
        });
        commonLssService.CheckGrid('LSS Appeal Grid Export', 'appealGrid');

        if ($scope.SearchClicked === true) { //if search button is clicked, collapse search panel after loading the grid data.
            $("#searchCriteriaPanelBar").data("kendoPanelBar").collapse($("li.k-state-active"));
        }

        //var grid = $("#appealGrid").data("kendoGrid");
        //grid.thead.kendoTooltip({
        //    filter: "th",
        //    position: "top",
        //    width: 110,
        //    animation: {
        //        open: {
        //            effects: "fade:in",
        //            duration: 500
        //        }
        //    },
        //    showAfter: 1000,
        //    content: function (e) {
        //        var target = e.target;
        //        if (target.text() === "")
        //            return "Lock Indicator";
        //        else
        //            return target.text();
        //    }
        //});

        $scope.AppealHomeGrid.element.off('dblclick');
        $scope.AppealHomeGrid.element.on('dblclick', function (e) {
            $scope.AppealInvoice();
        });
    };

    $scope.AppealGridOptions.change = function (e) {
        var selectedRows = this.select();
        if (selectedRows.length > 0 && this.dataItem(selectedRows[0]).LockedIndicator !== "1") {
            $scope.IsInvoiceSelected = true;
            EnableAllMenubarbuttons();
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }


            var selectedDataItems = [];
            for (var i = 0; i < selectedRows.length; i++) {
                var dataItem = this.dataItem(selectedRows[i]);
                selectedDataItems.push(dataItem);
                // Ranjan LSS-3968
                lssAPIFactory.lssAPIConnect('GET', getCurrentMilestoneAPI,
                {
                    envId: _envID,
                    invoiceId: selectedDataItems[0]["InvoiceID"]
                })
                   .success(function (result) {
                       if (result !== "APL" && result != "RAP") {
                           $("#btnCancelAppealText1").hide();
                       }
                       else {
                           $("#btnCancelAppealText1").show();
                       }
                   });
            }
            $scope.SelectedInvoiceID = selectedDataItems[0]["InvoiceID"];
            $scope.AssignAppealRequestData(selectedDataItems);
        }
        else {
            $scope.IsInvoiceSelected = false;
            DisableAllMenubarbuttons();
            $(selectedRows).removeClass("k-state-selected");
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }
    };

    $scope.ShowSearchPanel = function () {
        if ($scope.ShowSearchIndicator === false) {
            $("#searchCriteriaPanelBar").data("kendoPanelBar").expand($("#SearchPanel"), false);
            $scope.ShowSearchIndicator = true;
            $scope.ValidateSearchCriteria();
        }
        else if ($scope.ShowSearchIndicator === true)
            $scope.ShowSearchIndicator = false;
    }

    $scope.ClearSearchCriteria = function () {
        $scope.setColumnsApp = true;
        $scope.IsInvoiceSelected = false;
        DisableAllMenubarbuttons();
        $("#btnCancelAppealText1").show();
        $scope.showErrorMsg = false;
        var searchCriteriaCtrl = $("#SearchCriteria").data("kendoComboBox");
        searchCriteriaCtrl.select(3);
        $scope.SearchValue = '';
        $scope.ValidateSearchCriteria();
        $scope.SearchClicked = false;
        $("#appealGrid").data("kendoGrid").dataSource.read();
    }

    $scope.SearchCriteriaDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getInvoiceSearchCriteriaAPI,
                    data: {
                        envId: _envID,
                        companyId: _companyId
                    },
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            //result.unshift({ "UserGroupID": "All" });
                            options.success(result);
                            var searchCriteriaCtrl = $("#SearchCriteria").data("kendoComboBox");
                            searchCriteriaCtrl.select(3);
                            $scope.SearchCriteria = "4";
                        }
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        },
        schema: {
            model: {
                id: "InvoiceSearchCriteriaID",
                fields: {
                    InvoiceSearchCriteriaID: { type: "string" },
                    InvoiceSearchCriteriaDesc: { type: "string" }
                }
            }
        }
    };

    $scope.Criteria_OnChange = function (e) {
        $scope.showErrorMsg = false;
        $scope.ValidateSearchCriteria();
    }

    $scope.SearchValue_OnChange = function (e) {
        $scope.ValidateSearchCriteria();
    }

    $scope.ValidateSearchCriteria = function () {
        if ($scope.SearchValue !== '' && $scope.SearchCriteria !== null)
            $scope.DisableSearchButton = false;
        else
            $scope.DisableSearchButton = true;
    }

    $scope.SearchInvoice = function () {
        $scope.setColumnsApp = true;
        ////Ranjan-LSS-3971
        $scope.IsInvoiceSelected = false;
        DisableAllMenubarbuttons();
        var searchTextval = $scope.SearchValue;
        if ((isNaN(searchTextval) && angular.isNumber(+searchTextval)) && ($scope.SearchCriteria === "1" || $scope.SearchCriteria === "2")) {
            $scope.showErrorMsg = true;
        }
        else {
            $scope.showErrorMsg = false;
            $scope.SearchClicked = true;
            $("#appealGrid").data("kendoGrid").dataSource.read();
        }
    }

    $scope.AppealInvoice = function () {
        //Lock the selected invoice & redirect to AppealLineItems page
        var xErrorString = "";
        $.ajax({
            url: isInvoiceLockedAPI,
            type: 'POST',
            contentType: "application/json",
            asyc: false,
            data: JSON.stringify({
                envId: _envID,
                invoiceId: $scope.SelectedInvoiceID,
                empid: _employeeId,
                Component: 'RCO'
            }),
            dataType: "json",
            success: function (result) {
                if (result.split("~")[0] == "yes") {
                    xErrorString += result.split("~")[1] + "\n";
                }
                else {
                    $.ajax({
                        url: lockInvoiceAPI,
                        asyc: false,
                        data: {
                            envId: _envID,
                            invoiceId: $scope.SelectedInvoiceID,
                            employeeId: _employeeId
                        },
                        dataType: "json",
                        success: function (result) {
                            //$("#appealGrid").data("kendoGrid").dataSource.read();
                            if (result === "OK") {

                                var invMilestone = "";
                                lssAPIFactory.lssAPIConnect('GET', getCurrentMilestoneAPI,
                                                {
                                                    envId: _envID,
                                                    invoiceId: $scope.SelectedInvoiceID
                                                })
                                            .success(function (result) {
                                                invMilestone = result;
                                                if (invMilestone == 'APL' || invMilestone == 'RAP') {
                                                    ///
                                                    $scope.checkForAppealRulesValidation().success(function (data) {
                                                        var aplValidationErrCd = data;
                                                        if (aplValidationErrCd.length > 0 && aplValidationErrCd.trim() !== "") {
                                                            var xErrorMsg = "";

                                                            if (aplValidationErrCd.trim() === "DAYSFORAPL") {
                                                                xErrorMsg = "Number of allowed days to Appeal is exceeded for this invoice: ( " + $scope.SelectedInvoiceID + " )";
                                                            }
                                                            if (aplValidationErrCd.trim() === "NUMOFAPL") {
                                                                xErrorMsg = "Number of allowed appeals is already exceeded for this invoice: ( " + $scope.SelectedInvoiceID + " )";
                                                            }
                                                            showLssNotification('Legal Solutions Suite', xErrorMsg, "Error");
                                                        }
                                                        else {
                                                            window.location.href = returnFullUrl('/Invoice/AppealLineItems');
                                                        }
                                                    });
                                                    ///
                                                }
                                                else {
                                                    //Redirect to AppealLineItems page
                                                    $scope.getValidInvoiceforAppeal().success(function (data) {

                                                        $scope.data = data;
                                                        if ($scope.data === false) {
                                                            $scope.checkForAppealRulesValidation()
                                                            .success(function (data) {
                                                                var aplValidationErrCd = data;
                                                                if (aplValidationErrCd.length > 0 && aplValidationErrCd.trim() !== "") {
                                                                    var xErrorMsg = "";

                                                                    if (aplValidationErrCd.trim() === "DAYSFORAPL") {
                                                                        xErrorMsg = "Number of allowed days to Appeal is exceeded for this invoice: ( " + $scope.SelectedInvoiceID + " ) ";
                                                                    }
                                                                    if (aplValidationErrCd.trim() === "NUMOFAPL") {
                                                                        xErrorMsg = "Number of allowed appeals is already exceeded for this invoice: ( " + $scope.SelectedInvoiceID + " ) ";
                                                                    }

                                                                    //bootbox.dialog({ message: xErrorMsg, title: "Alert" })
                                                                    showLssNotification('Legal Solutions Suite', xErrorMsg, "Error");
                                                                }
                                                                else {
                                                                    lssAPIFactory.lssAPIConnect('GET', checkhasInvBeenReconsideredAPI,
                                                                          {
                                                                              envId: _envID,
                                                                              invoiceId: $scope.SelectedInvoiceID
                                                                          })
                                                                      .success(function (result) {
                                                                          if (result === "true") {
                                                                              bootbox.dialog({
                                                                                  message: $scope.Labels.msgaplreapet1 + "(<b>" + $scope.SelectedInvoiceID + "</b>) ." + $scope.Labels.msgaplreapet2,
                                                                                  title: $scope.Labels.LegalSolutionsSuite,
                                                                                  buttons: {
                                                                                      Yes: {
                                                                                          label: "Yes",
                                                                                          callback: function () {
                                                                                              lssAPIFactory.lssAPIConnect('GET', updateInvoicesCurrentMilestoneToAplAPI,
                                                                                                {
                                                                                                    envId: _envID,
                                                                                                    invoiceId: $scope.SelectedInvoiceID,
                                                                                                    milestone: "RAP",
                                                                                                    empid: _employeeId,
                                                                                                    LockId: 0,
                                                                                                    assempid: 0,
                                                                                                }).success(function (result) {
                                                                                                    window.location.href = returnFullUrl('/Invoice/AppealLineItems');

                                                                                                });

                                                                                          }
                                                                                      },
                                                                                      No: {
                                                                                          label: "No"
                                                                                      }
                                                                                  }
                                                                              });
                                                                          }
                                                                          else {
                                                                              lssAPIFactory.lssAPIConnect('GET', updateInvoicesCurrentMilestoneToAplAPI,
                                                                                 {
                                                                                     envId: _envID,
                                                                                     invoiceId: $scope.SelectedInvoiceID,
                                                                                     milestone: "RAP",
                                                                                     empid: _employeeId,
                                                                                     LockId: 0,
                                                                                     assempid: 0,
                                                                                 }).success(function (result) {
                                                                                     if (xErrorString.length > 0) {
                                                                                         // bootbox.dialog({ message: xErrorString, title: "Alert" })
                                                                                         showLssNotification('Legal Solutions Suite', xErrorString, 'Error');
                                                                                     }
                                                                                     else {
                                                                                         lssAPIFactory.lssAPIConnect('GET', SetMilestoneforCurrentInvoiceAPI,
                                                                                        {
                                                                                            envId: _envID,
                                                                                            invoiceId: $scope.SelectedInvoiceID,
                                                                                            milestone: "RAP",
                                                                                            empid: _employeeId,
                                                                                            LockId: 0,
                                                                                            assempid: 0,
                                                                                        }).success(function (result) {
                                                                                            window.location.href = returnFullUrl('/Invoice/AppealLineItems');
                                                                                        });

                                                                                     }
                                                                                 });

                                                                          }
                                                                      })
                                                                      .error(function (result) {
                                                                          alert(result);
                                                                      });
                                                                }
                                                            })
                                                            .error(function (data) {

                                                            });

                                                        }
                                                        else {
                                                            // bootbox.dialog({ message: "This invoice was not reduced and cannot be appealed", title: "Alert" })
                                                            showLssNotification('Legal Solutions Suite', "This invoice was not reduced and cannot be appealed", "warning");
                                                        }



                                                    }).error(function (data) {

                                                    });
                                                }
                                            });




                            }
                        },
                        error: function (result) {

                        }
                    });
                }
            }
        });






    }

    $scope.CancelAppeal = function () {
        lssAPIFactory.lssAPIConnect('GET', getCurrentMilestoneAPI,
        {
            envId: _envID,
            invoiceId: $scope.SelectedInvoiceID
        })
        .success(function (result) {
            $scope.CurrentMilestone = result;
        });
        bootbox.dialog({
            message: "Are you sure you want to cancel this Appeal Invoice (<b>" + $scope.SelectedInvoiceID + "</b>) ?",
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: cancelReconsiderAPI,
                            type: 'POST',
                            contentType: "application/json",
                            data: JSON.stringify({
                                envId: _envID,
                                invoiceId: $scope.SelectedInvoiceID,
                                employeeId: _employeeId,
                                CurrentMilestone: $scope.CurrentMilestone
                            }),
                            dataType: "json",
                            success: function (result) {
                                $("#appealGrid").data("kendoGrid").dataSource.read();
                                $scope.IsInvoiceSelected = false;
                                DisableAllMenubarbuttons();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                No: {
                    label: "No"
                }
            }
        });
    }

    $scope.ReleaseLock = function () {

        bootbox.confirm({
            title: "Question",
            message: "Are you sure you want to return to the Appeal Processing home page and unlock the invoice?",
            buttons: {
                cancel: {
                    label: '<i class="fa fa-times"></i>'
                },
                confirm: {
                    label: '<i class="fa fa-check"></i>'
                }
            },
            callback: function (result) {
                if (result === true) {
                    $.ajax({
                        url: releaseLockAPI,
                        type: 'POST',
                        contentType: "application/json",
                        data: JSON.stringify({
                            envId: _envID,
                            selectedInvoice: $scope.SelectedInvoiceID
                        }),
                        dataType: "json",
                        success: function (result) {
                            $("#appealGrid").data("kendoGrid").dataSource.read();
                        },
                        error: function (result) {

                        }
                    });
                }

            }
        });
    }

    $scope.AssignAppealRequestData = function (_selectedDataItems) {
        var _appealRequestData = [];
        _appealRequestData[0] = _selectedDataItems[0]["MatterID"];
        _appealRequestData[1] = _selectedDataItems[0]["MatterDesc"];
        _appealRequestData[2] = _selectedDataItems[0]["ClaimNumber"];
        _appealRequestData[3] = _selectedDataItems[0]["InvoiceID"];
        _appealRequestData[4] = _selectedDataItems[0]["FirmInvoiceNumber"];

        localStorageService.add("AppealRequestData", JSON.stringify(_appealRequestData));
    }

    $scope.ShowMatterInfoPopup = function (matterId, firmId, $event) {
        $event.preventDefault();
        localStorageService.add("HideSaveAndCancelButtons", true);
        var params = { "matterId": matterId, "firmId": firmId, 'PopupIndicator': $scope.PopupIndicator };
        commonLssService.setPopupParameters(params);
        //var _url = returnAppUrl(true) + "?popup=/Matter/Matter/MatterInfo/" + matterId + "," + firmId + "," + $scope.PopupIndicator;
        //showInModalWindow($("#dialog"), "Matter Information", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/MatterInformationPage.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Matter Information", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
    }

    $scope.getValidInvoiceforAppeal = function () {
        return $http({
            method: 'GET',
            cache: false,
            url: getValidInvoiceforAppeal,
            params: {
                envId: _envID,
                invoiceId: $scope.SelectedInvoiceID,

            }

        })
    }

    $scope.checkForAppealRulesValidation = function () {

        return $http({
            method: 'GET',
            cache: false,
            url: checkForAppealRulesValidation,
            params: {
                envId: _envID,
                invoiceId: $scope.SelectedInvoiceID,
            }
        })
    }


}]);