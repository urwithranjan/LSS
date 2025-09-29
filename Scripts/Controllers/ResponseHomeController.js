lssMvcApp.controllerProvider.register("ResponseHomeCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Response Home");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmResponseHome) != 'undefined')
            confirmLeavePage(event, $scope.frmResponseHome.$dirty, commonLssService.getTarget())
    });

    // ======================== Global Variables ==========================
    //$scope.Labels = GetScreenLocalizationLabels("ResponseHome");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.setColumnsResFrm = true;

    var envId = localStorageService.get("userProfileData").EnvId;
    firmId = localStorageService.get("userProfileData").CompanyId;
    employeeId = localStorageService.get("userProfileData").EmployeeId;
    var checkedOutBy = "";

    var companyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;

    var divisionUser = (companyTypeCode == 'D');
    $scope.isGroupingShowed = true;
    $scope.ShowSearchIndicator = false;
    $scope.IsInvoiceSelected = false;
    $scope.DisableSearchButton = false;
    $scope.SearchClicked = false;
    $scope.SelectedInvoiceID = 0;
    $scope.PopupIndicator = "POPUP";
    $scope.SearchValue = '';
    $scope.showErrorMsg = false;
    var SearchInvoiceID = localStorageService.get("SearchInvoiceID");
    if (SearchInvoiceID != null) {
        $scope.SearchClicked = true;
        $scope.SearchCriteria = 0;
        $scope.SearchValue = SearchInvoiceID;
        $scope.SelectedInvoiceID = SearchInvoiceID;
    }
    localStorageService.remove("SearchInvoiceID");
    $scope.enableResponseButton = false;

    //Start : Get Response Indicator from database
    $scope.getResponseShowInd = function () {
        $.ajax({
            url: getMaintenanceProcessOptsAPI,
            data: {
                envId: envId,
                userGrpId: localStorageService.get("userProfileData").UserGroupId,
                sPageLoc: "ResponseHome.html"
            },
            async: false,
            success: function (result) {
                var i = 0;
                result = JSON.parse(angular.toJson(result.Table));
                for (i = 0; i < result.length; i++) {
                    if (result[i].function_key.toUpperCase() == "LF_RESPONSE") {
                        $scope.enableResponseButton = true;
                        break;
                    }
                }
            },
            error: function (result) {
            }
        });
    };

    $scope.getResponseShowInd();
    //End : Get Response Indicator from database

    $scope.ResponseGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Response Home Grid Export', 'responseGrid'));
    //Grid DataSource
    $scope.gridDataSource = {
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                if ($scope.SearchClicked === false) { //usual page load scenario.
                    $.ajax({
                        url: getInvoicesPendingForResponseAPI,
                        data: {
                            envId: envId,
                            firmId: firmId,
                            divisionUser: divisionUser
                        },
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
                else if ($scope.SearchClicked === true) { //call search API with appropriate search values
                    $.ajax({
                        url: searchInvoicesPendingForResponseAPI,
                        dataType: "json",
                        type: 'POST',
                        contentType: 'application/json; charset=utf-8',
                        data: JSON.stringify({
                            envId: envId,
                            firmId: firmId,
                            divisionUser: divisionUser,
                            searchCriteriaId: $scope.SearchCriteria,
                            searchValue: $scope.SearchValue
                        }),                       
                        success: function (result) {
                            if (result == null) {                                                             
                                options.error(result);
                            }                        
                            else if (result.length == 0)
                                bootbox.alert("No results were found!");
                         
                            if (result !== null)
                                options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
                if ($scope.setColumnsResFrm) {
                    commonLssService.SetColumnOrderFromCriteria('responseGrid');
                    $scope.setColumnsResFrm = false;
                }
            }
        },
        batch: true,
        pageSize: $scope.ResponseGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "InvoiceID",
                fields: {
                    FirmInvoiceNo: { nullable: true, type: "string" },
                    InvoiceDate: { nullable: true, type: "date" },
                    ReceivedDate: { nullable: true, type: "date" },
                    InvoiceAmount: { nullable: true, type: "number" },
                    MatterName: { nullable: true, type: "string" },
                    MatterID: { nullable: true, type: "string" },
                    FirmID: { nullable: true, type: "number" },
                    InvoiceID: { nullable: true, type: "string" },
                    ClaimNo: { nullable: true, type: "string" },
                    CheckedOutByEmployeeId: { nullable: true, type: "string" },
                    CheckedOutByEmployeeName: { nullable: true, type: "string" },
                    PendingDaysCount: { nullable: true, type: "number" }
                }
            }
        }
    };


    $scope.ResponseGridOptions.dataSource = $scope.gridDataSource;
    $scope.ResponseGridOptions.autoBind = true;
    $scope.ResponseGridOptions.selectable = true;

    //$scope.ResponseGridOptions.columnReorder = function (e) {
    //    var responseGrid = $("#responseGrid").data('kendoGrid');
    //    if (typeof e.column.reorderable !== "undefined" && !e.column.reorderable) {
    //        // dont reorder first column. 
    //        if (e.oldIndex === 0 || (e.oldIndex > 0 && e.newIndex === 0)) {
    //            setTimeout(function () {
    //                responseGrid.reorderColumn(e.oldIndex, responseGrid.columns[e.newIndex]);
    //            }, 0);
    //        }
    //    }
    //    else if (typeof e.column.reorderable === "undefined" || e.column.reorderable) {
    //        // dont allow other columns to assign to first place.
    //        if (e.oldIndex > 0 && e.newIndex === 0) {
    //            setTimeout(function () {
    //                responseGrid.reorderColumn(e.oldIndex, responseGrid.columns[e.newIndex]);
    //            }, 0);
    //        }
    //    }
    //};

    $scope.ResponseGridOptions.columns = [{
        //field: "RowNumber",
        template: '#if (CheckedOutByEmployeeId == employeeId) {#<a href="\\#" title="#:CheckedOutByEmployeeName#" onclick="return false;"><span class="k-icon k-i-unlock"></span></a>#} else if (CheckedOutByEmployeeId != 0) {#<a href="\\#" title="#:CheckedOutByEmployeeName#" onclick="return false;"><span class="k-icon k-i-lock"></span></a>#}#',
        width: "40px",
        reorderable: false,
        resizable: false
    }, {
        field: "FirmInvoiceNo",
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        width:"7%",
        title: $scope.Labels.GrdColFirmInvoice
    }, {
        field: "InvoiceDate",
        title: $scope.Labels.GrdColInvoiceDate,
        template: "#= kendo.toString(kendo.parseDate(InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        width: "7%",

    }, {
        field: "ReceivedDate",
        title: $scope.Labels.GrdColReceivedDate,
        template: "#= kendo.toString(kendo.parseDate(ReceivedDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
        minScreenWidth: mobileWidth,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        width: "7%",

    }, {
        field: "InvoiceAmount",
        title: $scope.Labels.GrdColInvoiceAmount,
        minScreenWidth: tabletWidth,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        width: "5%",
        format: "{0:n2}"
    }, {
        field: "MatterName",
        title: $scope.Labels.GrdColMatterName,
        minScreenWidth: tabletWidth,
        width: "15%",
    }, {
        field: "MatterID",
        template: '<a href="##" ng-click="ShowMatterInfoPopup(#=MatterID#, #=FirmID#, $event)">#=MatterID#</a>',
        title: $scope.Labels.GrdColMatterID,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        width: "5%",
        minScreenWidth: tabletWidth
    }, {
        field: "InvoiceID",
        title: $scope.Labels.GrdColInvoiceID,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        width: "5%",
        minScreenWidth: tabletWidth
    }, {
        field: "ClaimNo",
        title: $scope.Labels.GrdColClaimNo,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        width: "7%",
        minScreenWidth: tabletWidth
    }, {
        field: "PendingDaysCount",
        title: $scope.Labels.GrdColPendingDaysCount,
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
        minScreenWidth: tabletWidth,
        width: "5%",
    }];

    $scope.ResponseGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Response Grid Export', 'responseGrid');
        if ($scope.SearchClicked === true) { //if search button is clicked, collapse search panel after loading the grid data.
            $("#searchCriteriaPanelBar").data("kendoPanelBar").collapse($("li.k-state-active"));
        }

        //var grid = $("#responseGrid").data("kendoGrid");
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

        //$('#responseGrid').on('dblclick', 'table tr', function () {
        //    if ($scope.enableResponseButton)
        //        $scope.ResponseInvoice();
        //});
    };
    

    $('#responseGrid').on('dblclick', 'table tr', function (e) {
        var row = this;
        var grid = $("#responseGrid").data("kendoGrid");
        var item = grid.dataItem(row);
        if ($scope.enableResponseButton && item != undefined && $scope.InvoiceIsNotLocked(item.CheckedOutByEmployeeId)){
            $scope.ResponseInvoice();
        }
        else {
            $scope.IsInvoiceSelected = false;
            $(row).removeClass("k-state-selected");
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }
    });

    $scope.ResponseGridOptions.change = function (e) {
        var selectedRows = this.select();
        var dataItemNew = selectedRows[0];
        checkedOutBy = this.dataItem(selectedRows[0]).CheckedOutByEmployeeId;
        if ($scope.enableResponseButton && selectedRows.length > 0 && $scope.InvoiceIsNotLocked(this.dataItem(selectedRows[0]).CheckedOutByEmployeeId)) {
            $scope.IsInvoiceSelected = true;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            var selectedDataItems = [];
            for (var i = 0; i < selectedRows.length; i++) {
                var dataItem = this.dataItem(selectedRows[i]);
                selectedDataItems.push(dataItem);
            }
            $scope.SelectedInvoiceID = selectedDataItems[0]["InvoiceID"];
            $scope.AssignResponseRequestData(selectedDataItems);
        }
        else {
            $scope.IsInvoiceSelected = false;
            $(dataItemNew).removeClass("k-state-selected");
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }
    };

    $scope.InvoiceIsNotLocked = function (checkedOutByEmployeeId) {
        return (checkedOutByEmployeeId == employeeId) || (checkedOutByEmployeeId == 0);
    }

    $scope.ShowSearchPanel = function () {
        if ($scope.ShowSearchIndicator === false) {
            $("#searchCriteriaPanelBar").data("kendoPanelBar").expand($("#SearchPanel"), false);
            $scope.ShowSearchIndicator = true;
            $scope.ValidateSearchCriteria();
        }
        else if ($scope.ShowSearchIndicator === true)
            $scope.ShowSearchIndicator = false;
    }

    $scope.CloseSearchPanel = function () {
        $scope.showErrorMsg = false;
        var searchCriteriaCtrl = $("#SearchCriteria").data("kendoComboBox");
        searchCriteriaCtrl.select(0);
        $scope.SearchValue = '';
        $scope.ValidateSearchCriteria();
        $scope.SearchClicked = false;
        $scope.setColumnsResFrm = true;
        $("#responseGrid").data("kendoGrid").dataSource.read();
    }

    $scope.SearchCriteriaDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getInvoiceSearchCriteriaAPI,
                    data: {
                        envId: envId,
                        companyId: firmId
                    },
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            //result.unshift({ "UserGroupID": "All" });
                            result.pop();
                            options.success(result);
                            var searchCriteriaCtrl = $("#SearchCriteria").data("kendoComboBox");
                            searchCriteriaCtrl.select(0);
                            $scope.SearchCriteria = "1";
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
        var searchTextval = $scope.SearchValue;
        if ((isNaN(searchTextval) && angular.isNumber(+searchTextval)) && ($scope.SearchCriteria === "1" || $scope.SearchCriteria === "2")) {
            $scope.showErrorMsg = true;
        }
        else {
            $scope.showErrorMsg = false;
            $scope.SearchClicked = true;
            $("#responseGrid").data("kendoGrid").dataSource.read();
        }
    }

    $scope.ResponseInvoice = function () {
        //Lock the selected invoice & redirect to ResponseLineItems page
        $.ajax({
            url: isInvoiceLockedAPI,
            type: 'POST',
            contentType: "application/json",
            async: false,
            data: JSON.stringify({
                envId: envId,
                invoiceId: $scope.SelectedInvoiceID,
                empid: employeeId,
                Component: 'HOM'
            }),
            dataType: "json",
            success: function (result) {
                if (result.split("~")[0] == "yes") {
                    var xErrorString = result.split("~")[1] + "\n";
                    showLssNotification($scope.Labels.LegalSolutionSuite, xErrorString, 'danger');
                    //bootbox.alert(xErrorString);
                }
                else {
                    $.ajax({
                        url: isPhaseResolutionAPI,
                        async: false,
                        data: {
                            envId: envId,
                            invoiceId: $scope.SelectedInvoiceID,
                            phaseCode: 'RES'
                        },
                        dataType: "json",
                        success: function (result) {
                            if (result == false) {
                                showLssNotification($scope.Labels.LegalSolutionSuite, "Invoice " + $scope.SelectedInvoiceID + " is no longer available for response.", 'danger');
                                //bootbox.alert("Invoice " + $scope.SelectedInvoiceID+  " is no longer available for response.");
                            }
                            else {
                                $.ajax({
                                    url: lockInvoiceAPI,
                                    data: {
                                        envId: envId,
                                        invoiceId: $scope.SelectedInvoiceID,
                                        employeeId: employeeId
                                    },
                                    dataType: "json",
                                    success: function (result) {
                                        if (result === "OK") {
                                            window.location = returnFullUrl('Invoice/ResponseLineItems/');
                                        }
                                    },
                                    error: function (result) {
                                    }
                                });
                            }
                        },
                        error: function (result) {
                        }
                    });
                }
            },
            error: function (result) {

            }
        });
    }


    $scope.AssignResponseRequestData = function (_selectedDataItems) {
        var _responseRequestData = [];
        _responseRequestData[0] = _selectedDataItems[0]["FirmInvoiceNo"];
        _responseRequestData[1] = _selectedDataItems[0]["MatterID"];
        _responseRequestData[2] = _selectedDataItems[0]["MatterName"];
        _responseRequestData[3] = _selectedDataItems[0]["ClaimNo"];
        _responseRequestData[4] = _selectedDataItems[0]["InvoiceID"];

        localStorageService.add("ResponseRequestData", JSON.stringify(_responseRequestData));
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
}]);
