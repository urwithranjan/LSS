lssMvcApp.controllerProvider.register("DataExchangeLoggingCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', '$timeout', '$route', '$templateCache', 'lssAPIFactory', function ($scope, $controller, $http, $compile, commonLssService, $timeout, $route, $templateCache, lssAPIFactory) {
    updateTokens();
    commonLssService.setTitle("Data Exchange Logging");

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmDELogging) != 'undefined')
            confirmLeavePage(event, $scope.frmDELogging.$dirty, commonLssService.getTarget())
        localStorageService.add("cDirty", 'false');
    });

    //$scope.Labels = GetScreenLocalizationLabels("DataExchangeLogging");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.ShowDEGrid = false;
    $scope.DataExchangeCriteria = JSON.parse('{"REQUEST_ID":"","REQUEST_FROM":"","REQUEST_TO":"","REQUEST_TYPE":"","PACKET_TYPE":"","STATUS":"","REQUEST_ON":"","SEARCH_BY":"","SEARCH_BY_TEXT":"","sortOrder":""}')

    $("#dtFrom").kendoDatePicker({
        format: "MM/dd/yyyy",
    });
    SetFocus('txtRequestId', 500, 1);
    $("#dtTo").kendoDatePicker({
        format: "MM/dd/yyyy",
    });

    $scope.listViewTemplateDEPacket = $("#templateDEPacket").html();
    $scope.listViewTemplateEventHistory = $("#DEEventDetails").html();

    LoadDataExchangeScreen();

    function LoadDataExchangeScreen() {
        $.ajax({
            url: GetDESupportInfoAPI,
            async: false,
            cache: false,
            success: function (result) {
                $scope.DESupportInfo = result;
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    $scope.GridSortData = [
        {
            key: "REQUEST_ID", Value: "DATAEXCHANGE_REQUEST.REQUEST_ID"
        },
        {
            key: "REQUEST_TYPE", Value: "req.SUPPORT_DESC"
        },
        {
            key: "PACKET_TYPE", Value: "pack.SUPPORT_DESC"
        },
        {
            key: "STATUS", Value: "stat.SUPPORT_DESC"
        },
        {
            key: "REQUEST_ON", Value: "REQUEST_DTM"
        },
        {
            key: "EXCEPTIONS", Value: "CASE when ISNULL(Sum(DATAEXCHANGE_REQUEST_EVENTEXCEPTIONS.EXCEPTION_ID),0) > 0 then '''yes''' else '''no''' end"
        }
    ];

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case "REQUEST_ID":
                return "DATAEXCHANGE_REQUEST.REQUEST_ID";
            case "REQUEST_TYPE":
                return "req.SUPPORT_DESC";
            case "PACKET_TYPE":
                return "pack.SUPPORT_DESC";
            case "STATUS":
                return "stat.SUPPORT_DESC";
            case "REQUEST_ON":
                return "REQUEST_DTM";
            case "EXCEPTIONS":
                return "DATAEXCHANGE_REQUEST_EVENTEXCEPTIONS.EXCEPTION_ID";
        }
    }
    $scope.sortColumn = function (sortData) {
        if (sortData.length != 0) {
            for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                if ($scope.GridSortData[i].key == sortData[0].field) {
                    $scope.value = $scope.GridSortData[i].Value;
                    break;
                }
            }
            $scope.sortOrderData = 'order by ' + $scope.value + " " + sortData[0].dir + '';
            $scope.DataExchangeCriteria.sortOrder = $scope.sortOrderData;
        }
    };

    function filterColumn(filterData) {
        var gridFilter = [];
        if (filterData.length != 0) {
            for (var j = 0; j <= filterData.length - 1; j++) {
                var value = filterData[j].value;
                var field = $scope.GetGridFieldName(filterData[j].field);
                var operator = filterData[j].operator;
                gridFilter.push({ field: field, operators: operator, value: value })
            }
            return gridFilter;
        }
        return null;
    };

    $scope.DEGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Data Exchange Logging Grid Export', 'DEGrid'));
    $scope.DEEventHistoryGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS DE Events History Grid Export', 'DEEventHistoryGrid'));

    $scope.LoadDELoggingGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $scope.DataExchangeCriteria.filterData = "";
                $scope.DataExchangeCriteria.PageNumber = options.data.page;
                $scope.DataExchangeCriteria.TotalRecordToFetch = parseInt(options.data.pageSize);
                if (options.data.sort != undefined && options.data.sort.length != 0) {
                    $scope.sortColumn(options.data.sort);
                }
                if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                    $scope.DataExchangeCriteria.filterData = filterColumn(options.data.filter.filters);
                }
                $.ajax({
                    url: GetDataExchangeLoggingResultsAPI,
                    dataType: "json",
                    type: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    data: JSON.stringify($scope.DataExchangeCriteria),
                    cache: false,
                    success: function (result) {
                        $scope.DEGridData = result;
                        options.success(result);
                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            }
        },
        serverPaging: true,
        serverSorting: true,
        serverFiltering: true,
        pageSize: $scope.DEGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "",
                fields: {
                    REQUEST_ID: { editable: false },
                    REQUEST_TYPE: { editable: false},
                    PACKET_TYPE: { editable: false },
                    STATUS: { editable: false },
                    REQUEST_ON: { editable: false, type: "date" },
                    EXCEPTIONS: { editable: false }
                }
            },
            total: function (response) {
              
        if (response.length != 0)
        {
            return response[0].Total;
        }
                   
        else
            return 0;

    }
        }
    });

    $scope.DEGridOptions.columns = [
        { field: "REQUEST_ID", title: $scope.Labels.grdRequestId,attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
        { field: "REQUEST_TYPE", title: $scope.Labels.grdRequestType },
        { field: "PACKET_TYPE", title: $scope.Labels.grdPacketType },
        { field: "STATUS", title: $scope.Labels.grdStatus },
        { field: "REQUEST_ON", title: $scope.Labels.grdRequestOn, template: "#=(REQUEST_ON== null) ? ' ' : kendo.toString(kendo.parseDate(REQUEST_ON, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" },
        { field: "", title: $scope.Labels.grdViewPacket, template: "<a href='' ng-click='ExpandGridRow(#=REQUEST_ID#,this,0)'>"+ $scope.Labels.DXViewPkt + "</a>" },
        { field: "", title: $scope.Labels.grdEvents, template: "<a href='' ng-click='ExpandGridRow(#=REQUEST_ID#,this,1)'>" + $scope.Labels.DXEventHis + "</a>" },
        { field: "EXCEPTIONS", title: $scope.Labels.grdExceptions}
    ];

    $scope.DEGridOptions.dataSource = $scope.LoadDELoggingGrid;
    $scope.DEGridOptions.autoBind = false;

    $scope.DEGridOptions.detailInit = function (e) {
        var RequestId = e.data.REQUEST_ID;
        $scope.DEPacketSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: GetPushedPacketForRequestIdAPI,
                        data: { RequestId: RequestId },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            $scope.PacketXML = result.PUSH_XML;
                            options.success([{ PACK_REQUEST_ID: result.REQUEST_ID, PACK_REQUEST_DTM: result.EVENT_DTM }]);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });

        $scope.listViewDEPacket = e.detailRow.find(".DEPacket-details").data("kendoListView");
        $scope.listViewDEPacket.setDataSource($scope.DEPacketSource);

        var txtDEPacket = e.detailRow.find("#txtDEPacket");
        txtDEPacket[0].value = $scope.PacketXML;

        $scope.DEEventsSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: GetEventHistoryForRequestIdAPI,
                        data: { RequestId: RequestId },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            $scope.ResponseXMl = result.RESPONSE_XML;
                            $scope.PushXMl = result.PUSH_XML;
                            $scope.lstEventHistory = result.lstEventHistory;
                            options.success([{
                                REQUEST_ID: result.REQUEST_ID, REQUEST_STATUS: result.REQUEST_STATUS, REQUEST_DTM: result.REQUEST_DTM, EVENT_ID: result.EVENT_ID,
                                EVENT_STATUS: result.EVENT_STATUS, EVENT_START_DTM: result.EVENT_START_DTM, EVENT_FINISH_DTM: result.EVENT_FINISH_DTM
                            }]);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });

        $scope.listViewDEEvent = e.detailRow.find(".DEEvent-details").data("kendoListView");
        $scope.listViewDEEvent.setDataSource($scope.DEEventsSource);

        var txtDEEventResponseXML = e.detailRow.find("#txtDEEventResponseXML");
        txtDEEventResponseXML[0].value = $scope.ResponseXMl;

        var txtDEEventPushXML = e.detailRow.find("#txtDEEventPushXML");
        txtDEEventPushXML[0].value = $scope.PushXMl;

        $scope.DEEventHistorySource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success($scope.lstEventHistory);
                }
            },
            pageSize: 5
        });

        $scope.DEEventHistoryGrid = e.detailRow.find(".DEEventHistoryGrid").data("kendoGrid");
        $scope.DEEventHistoryGrid.setDataSource($scope.DEEventHistorySource);
        $scope.DEEventHistoryGridOptions.autoBind = true;

        $scope.DEEventHistoryGridOptions.columns = [
           { field: "HISTORY_ID", title: $scope.Labels.grdHistoryId },
           { field: "STATUS", title: $scope.Labels.grdStatus },
           { field: "HISTORY_DTM", title: $scope.Labels.grdHistoryDTM }
        ];

    }

    $scope.LoadDEGrid = function () {        
        $scope.DataExchangeCriteria.REQUEST_FROM = kendo.toString(kendo.parseDate($("#dtFrom").data("kendoDatePicker").value()), "MM/dd/yyyy");
        $scope.DataExchangeCriteria.REQUEST_TO = kendo.toString(kendo.parseDate($("#dtTo").data("kendoDatePicker").value()), "MM/dd/yyyy");
        if (DELoggingValidator.validate()) {
            $scope.ShowDEGrid = true;
            //$scope.LoadDELoggingGrid.read();
            var DELoggingGrid = $("#DEGrid").data("kendoGrid");
            DELoggingGrid.dataSource.page(1);
        }
    }

    $scope.ClearSearch = function () {
        $scope.DataExchangeCriteria = JSON.parse('{"REQUEST_ID":"","REQUEST_FROM":"","REQUEST_TO":"","REQUEST_TYPE":"","PACKET_TYPE":"","STATUS":"","REQUEST_ON":"","SEARCH_BY":"","SEARCH_BY_TEXT":""}')
        $("#dtFrom").data("kendoDatePicker").value("");
        $("#dtTo").data("kendoDatePicker").value("");
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.LoadDELoggingGrid.read();
    }

    $scope.ExpandGridRow = function (RequestId, event, Tab) {
        if (event != null) {
            var uid = event.dataItem.uid;
            var row = $("[data-uid=" + uid + "]");
            var DELoggingGrid = $("#DEGrid").data("kendoGrid");
            var selectedItem = DELoggingGrid.dataItem(row);
            $scope.getDEdetails = selectedItem;
            //Collapse all the rows
            var allMasterRows = DELoggingGrid.tbody.find('>tr.k-master-row');
            for (var i = 0; i < allMasterRows.length; i++) {
                DELoggingGrid.collapseRow(allMasterRows.eq(i));
            }
            //Expand the selected row
            DELoggingGrid.expandRow(row);
            $timeout(function () {
                $('.DEtab-details').data("kendoTabStrip").select(Tab);
            }, 500);
        }
        
    }

    $("#dtFrom").keypress(function (evt) {
        var isValid = false;
        var keycode = evt.charCode || evt.keyCode;
        if ((keycode >= 48 && keycode <= 57) || keycode == 9 || keycode == 47)
            isValid = true;

        return isValid;
    });

    $("#dtTo").keypress(function (evt) {
        var isValid = false;
        var keycode = evt.charCode || evt.keyCode;
        if ((keycode >= 48 && keycode <= 57) || keycode == 9 || keycode == 47)
            isValid = true;

        return isValid;
    });

    var DELoggingValidator = $("#wrapper").kendoValidator({
        rules: {
            SearchForRule: function (input) {
                var isValid = true;
                if (input.is("[name=txtSearchFor]")) {
                    if ($scope.DataExchangeCriteria.SEARCH_BY == "" && $scope.DataExchangeCriteria.SEARCH_BY_TEXT !== "")
                        isValid = false;
                }
                return isValid;
            },
            FromDateRule: function (input) {
                var isValid = true;
                if (input.is("[name=dtFrom]")) {
                    var FromDate = kendo.toString(kendo.parseDate($("#dtFrom").data("kendoDatePicker").value()), "MM/dd/yyyy");
                    var ToDate = kendo.toString(kendo.parseDate($("#dtTo").data("kendoDatePicker").value()), "MM/dd/yyyy");
                    if ((ToDate !== null && ToDate !== "") && ((FromDate === null || FromDate === "")))
                        isValid = false;
                }
                return isValid;
            },
            ToDateRule: function (input) {
                var isValid = true;
                if (input.is("[name=dtTo]")) {
                    var FromDate = kendo.toString(kendo.parseDate($("#dtFrom").data("kendoDatePicker").value()), "MM/dd/yyyy");
                    var ToDate = kendo.toString(kendo.parseDate($("#dtTo").data("kendoDatePicker").value()), "MM/dd/yyyy");
                    if ((FromDate !== null && FromDate !== "") && ((ToDate === null || ToDate === "")))
                        isValid = false;
                }
                return isValid;
            },
            FormToDateRule: function (input) {
                var isValid = true;
                if (input.is("[name=dtTo]")) {
                    var FromDate = new Date(kendo.toString(kendo.parseDate($("#dtFrom").data("kendoDatePicker").value()), "MM/dd/yyyy"));
                    var ToDate = new Date(kendo.toString(kendo.parseDate($("#dtTo").data("kendoDatePicker").value()), "MM/dd/yyyy"));
                    if (FromDate !== null && ToDate !== null) { 
                        if (ToDate < FromDate)
                            isValid = false;
                    }
                }
                return isValid;
            }
        },
        messages: {
            SearchForRule: $scope.Labels.MsgSearchBy,
            FromDateRule: $scope.Labels.MsgFromDate,
            ToDateRule: $scope.Labels.MsgToDate,
            FormToDateRule: $scope.Labels.MsgFromTo
        }
    }).data("kendoValidator");

    $scope.adjustGridWidth = function () {
        var grid = $("#DEGrid").data("kendoGrid");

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