var profileData = localStorageService.get("userProfileData");
var EVENT_TYPE_NONE = '-1';
var EVENT_TYPE_MATTERREQSETUP = '1';
var EVENT_TYPE_MATTERREQASSIGN = '2';
var EVENT_TYPE_MATTERREQEMAIL = '3';
var EVENT_TYPE_MATTEREMAILASGNSENT = '4';
var EVENT_TYPE_MATTERREASSIGN = '5';
var EVENT_TYPE_MATTERREQICAR = '6';
var EVENT_TYPE_MATTERSTAFF = '6';
var EVENT_TYPE_ICARREVIEW = '7';
var EVENT_TYPE_STAFFINGREVIEWINIT = '9';
var EVENT_TYPE_MATTERBUDGET = '10';
var EVENT_TYPE_BUDGETREVIEWINIT = '11';
var EVENT_TYPE_ICARCONSULT = '15';
var EVENT_TYPE_ICARUPDATE = '16';
var EVENT_TYPE_STAFFCONSULT = '17';
var EVENT_TYPE_STAFFUPDATE = '18';
var EVENT_TYPE_BUDGETCONSULT = '21';
var EVENT_TYPE_BUDGETUPDATE = '22';
var EVENT_TYPE_STAFFINGREVIEWCHNG = '23';
var EVENT_TYPE_STAFFCHNGCONSULT = '25';
var EVENT_TYPE_BUDGETREVIEW = '26';
var EVENT_TYPE_BUDGETCHNGCONSULT = '28';
var EVENT_TYPE_SUITAPPROACHINGTRIALREPORT = '29';
var EVENT_TYPE_CLAIM_CLOSED = '30';
var EVENT_TYPE_DOCREVIEW = '50';
var EVENT_TYPE_CALENDARREVIEW = '60';
var EVENT_TYPE_CALENDARREVIEW_FUTURE = '61';
var EVENT_TYPE_INVOICEREVIEW = '77';
var EVENT_TYPE_NPMATTERREQAUDASSIGN = '80';
var EVENT_TYPE_NPMATTERREQREVIEW = '81';
var EVENT_TYPE_SATREPORT = '108';
var EVENT_TYPE_NOTEREVIEW = '110';
var EVENT_TYPE_INVOICEVOIDED = '90';
var EVENT_TYPE_THIRDPARTYINVOICESVOIDED = '91';
var EVENT_TYPE_THIRDPARTYEXPENSEREVIEW = '113';
var EVENT_TYPE_BUDGET_REQ_REV_NEXT_APPROVER = '114';
var EVENT_TYPE_CALENDARREVIEW_GLOBAL = '62';
var EVENT_TYPE_LAWFIRMPENDING = '997';
var EVENT_TYPE_LAWFIRMTODAY = '998';
var EVENT_TYPE_LAWFIRMOVERDUE = '999';
var EVENT_TYPE_SURVEYNEEDEDONCLOSEDFILE = '33';
var INVOICES_FAILED_FORPAYMENT_INSUFFRESERVES = '177';

lssMvcApp.controllerProvider.register("TODOCtrl", ['$scope', '$compile', '$timeout', 'commonLssService', function ($scope, $compile, $timeout, commonLssService) {
    updateTokens();
    localStorageService.add("UpdateTemplateInd", null);
    commonLssService.setTitle("Todo");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmTodo) != 'undefined') {
            confirmLeavePage(event, $scope.frmTodo.$dirty, commonLssService.getTarget())
            localStorageService.add("cDirty", 'false');
        }
    });

    var oldURL = document.referrer;
    if (oldURL.indexOf('Matter/MatterInfo') == -1) {
        localStorageService.remove("SelectedTodoType");
    }

    $scope.TodoNrrFlag = false;
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.TodoNrrFlag = systemParentCoOptions[0].TODO_NRR_NEW === "Y";

    $scope.isAllSelected = false;
    $scope.sortOrderData = "";
    $scope.gridFilterData = "";
    $scope.checkBoxes = [];
    $scope.selItem = null;
    $scope.prevSelectedTypeId = localStorageService.get("SelectedTodoType");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = localStorageService.get("commonLabels");
    var data = [];
    $scope.matterSearch = function (e) {
        window.location = returnFullUrl("Matter/Matter");
    };
    localStorageService.add("ReturnPage", "Tools/Todo/");
    $('#layoutHeader').show();
    $('#layoutFooter').show();
    updateCats();

    $scope.changeGrid = function (type) {
        localStorageService.add("SelectedTodoType", type.EventTypeId);
        $("#title").text(type.Description);
        if ((type.Description == "Notes For Review") || (type.Description == "Notes Requiring Review"))
            localStorageService.add("NotereviewforBack", type);
        $scope.selItem = type;
        data = [];
        var rowsPerSize = 100;
        var pageNumber = 1;
        updateGrid(type.EventTypeId, pageNumber, rowsPerSize);

        var grid = $("#todoGrid").data("kendoGrid");
        if (grid) {
            grid.wrapper.html("");
            grid.destroy();
        }
    };

    function updateGrid(type, pageNumber, rowsPerSize) {
        kendo.ui.progress($(document.body), true);
        $scope.type = type;
        $.ajax({
            url: todosAPI,
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({
                eventTypeId: $scope.selItem.EventTypeId,
                newFlag: $scope.TodoNrrFlag,
                pageNumber: pageNumber,
                rowsPerSize: rowsPerSize,
                sortOrder: 'null',
                filterData: 'null'
            }),
            dataType: "json",
            success: function (result) {
                kendo.ui.progress($(document.body), false);
                data = [];
                $scope.loadGrid(result);
                $("#btnSelectAll").html('Select All');
                $scope.isAllSelected = false;
            }
        });
    };

    $scope.removeSpacesAndGetValue = function (strValue) {
        if (!angular.isString(strValue)) {
            return string;
        }
        return $scope.Labels[strValue.replace(/[\s]/g, '')] || strValue;
    }

    function getColumns(data) {
        var columns = [];
        var columnIndex = 0;
        var oldHeaderText = "";
        var newHeaderText = "";
        var columnType = "";
        for (fieldname in data[0]) {
            if (fieldname === "EventId" ||
                fieldname === "EventTypeId" ||
                fieldname === "NoteCd" ||
                (fieldname === "FirmId") ||
                (fieldname === "OriginalInvoiceAmt" && $scope.selItem.EventTypeId == EVENT_TYPE_INVOICEREVIEW) ||
                (fieldname === "FirmName" && ($scope.selItem.EventTypeId == EVENT_TYPE_LAWFIRMOVERDUE || ($scope.selItem.EventTypeId == EVENT_TYPE_MATTERREQASSIGN))) ||
                (fieldname === "TypeId" && $scope.selItem.EventTypeId == EVENT_TYPE_NOTEREVIEW) ||
                (fieldname === "NoteId" && $scope.selItem.EventTypeId == EVENT_TYPE_NOTEREVIEW) ||
                (fieldname === "EmpId" && $scope.selItem.EventTypeId == EVENT_TYPE_NOTEREVIEW) ||
                (fieldname === "ToDoDesc" && $scope.selItem.EventTypeId == EVENT_TYPE_NOTEREVIEW) ||
                (fieldname === "PendingActivityCount" && ($scope.selItem.EventTypeId == EVENT_TYPE_CALENDARREVIEW || $scope.selItem.EventTypeId == EVENT_TYPE_CALENDARREVIEW_FUTURE)) ||
                (fieldname === "BudgetAmount" && ($scope.selItem.EventTypeId == EVENT_TYPE_CALENDARREVIEW || $scope.selItem.EventTypeId == EVENT_TYPE_CALENDARREVIEW_FUTURE || $scope.selItem.EventTypeId == EVENT_TYPE_MATTERREQASSIGN)) ||
                (fieldname === "ToDoListDesc" && ($scope.selItem.EventTypeId == EVENT_TYPE_CALENDARREVIEW || $scope.selItem.EventTypeId == EVENT_TYPE_CALENDARREVIEW_FUTURE || $scope.selItem.EventTypeId == EVENT_TYPE_MATTERREQASSIGN)) ||
                (fieldname === "CustReferenceNo" && ($scope.selItem.EventTypeId != EVENT_TYPE_THIRDPARTYINVOICESVOIDED) && ($scope.selItem.EventTypeId != EVENT_TYPE_INVOICEREVIEW)) ||
                (fieldname === "MatterId" && $scope.selItem.EventTypeId == EVENT_TYPE_INVOICEREVIEW) ||
                (fieldname === "HasAccess" && $scope.selItem.EventTypeId == EVENT_TYPE_INVOICEREVIEW) ||
                (fieldname === "ClaimRepName" && $scope.selItem.EventTypeId == EVENT_TYPE_INVOICEREVIEW) ||
                (fieldname === "AuthoredBy" && ($scope.selItem.EventTypeId == EVENT_TYPE_MATTERREQASSIGN)) ||
                (fieldname === "ResponsibleParty" && ($scope.selItem.EventTypeId == EVENT_TYPE_MATTERREQASSIGN))
            )
                continue;

            if (defaultDateRegex.test(data[0][fieldname]))
                columnType = "date";
            else
                columnType = "";

            if (fieldname === "CustReferenceNo" && ($scope.selItem.EventTypeId != EVENT_TYPE_INVOICEREVIEW))
                fieldname = "ClaimNumber";

            if (fieldname === "CustReferenceNo" && ($scope.selItem.EventTypeId == EVENT_TYPE_INVOICEREVIEW))
                oldHeaderText = "ClaimNumber";
            else
                oldHeaderText = fieldname;
            newHeaderText = "";
            newHeaderText += oldHeaderText + "_ColName";

            columns[columnIndex] = {
                field: fieldname,
                title: $scope.Labels[newHeaderText],
                width: "7%"
            };

            if (columnType !== "" && fieldname != "DueDt" && fieldname != "RecDt") {
                columns[columnIndex].type = columnType;
                columns[columnIndex].format = "{0:g}";
                columns[columnIndex]['width'] = "4%";
            }
            else if (fieldname == "ToDoListDesc") {
                columns[columnIndex]['width'] = "10%";
            }
            else if (fieldname == "NotesType" && $scope.selItem.EventTypeId == EVENT_TYPE_NOTEREVIEW) {
                columns[columnIndex]['width'] = "4%";
            }
            else if (fieldname == "FirmName") {
                columns[columnIndex]['width'] = "10%";
            }
            else if (fieldname == "Total") {
                columns[columnIndex]['width'] = "4%";
            }
            else if (fieldname == "ClaimRep") {
                columns[columnIndex]['width'] = "5%";
            }
            else if (fieldname == "BudgetAmount" || fieldname == "Amount") {
                columns[columnIndex].type = "number";
                columns[columnIndex].format = "{0:n2}";
                columns[columnIndex]['width'] = "5%";
            }
            else if (fieldname == "DueDt" || fieldname == "LastUpdatedDtm" || fieldname == "RecDt" || fieldname == "InvoiceDate") {
                columns[columnIndex].type = "date";
                columns[columnIndex].format = "{0: MM/dd/yyyy}";
                columns[columnIndex]['width'] = "4%";
            }

            if (fieldname == "DueDt") {
                columns[columnIndex] = {
                    template: "#if(kendo.parseDate(DueDt, 'MM/dd/yyyy') < kendo.parseDate(new Date(), 'MM/dd/yyyy')){#<span style='color:red'>#= (DueDt === null?' ':kendo.toString(kendo.parseDate(DueDt), 'MM/dd/yyyy'))#</span>#} else {#<span>#= (DueDt === null?' ':kendo.toString(kendo.parseDate(DueDt), 'MM/dd/yyyy'))#</span>#}#",
                    field: "DueDt",
                    title: $scope.Labels.DueDt_ColName,
                    width: "4%"
                };
            }
            if (fieldname == "Readby") {
                columns[columnIndex]['width'] = "0%";
                columns[columnIndex]['hidden'] = true;
            }
            if (fieldname == "ISREAD" && ($scope.selItem.EventTypeId == EVENT_TYPE_NOTEREVIEW)) {
                columns[columnIndex].filterable = false;
                columns[columnIndex]['template'] = "# if (ISREAD === 'N') { # <img src=\"Content/images/appicons/mail.png\" title=\"Action Pending By: #=Readby#\" alt=\"image\" /> # }  else { # <img src=\"Content/images/appicons/open-mail.png\" title=\"Read by: #=Readby#\" alt=\"image\" /> # } #";
                columns[columnIndex]['width'] = "5%";
            }
            if (fieldname == "ClaimantId") {
                columns[columnIndex].filterable = { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } };
                columns[columnIndex]['width'] = "5%";
            }
            if (fieldname === "DatePosted") {
                columns[columnIndex]['template'] = "#= (DatePosted === null?' ':kendo.toString(kendo.parseDate(DatePosted), 'MM/dd/yyyy'))#";
                columns[columnIndex]['width'] = "7%";
            }
            if (fieldname === "LastUpdatedDtm") {
                columns[columnIndex]['template'] = "#= (LastUpdatedDtm === null?' ':kendo.toString(kendo.parseDate(LastUpdatedDtm), 'MM/dd/yyyy'))#";
                columns[columnIndex]['width'] = "4%";
            }
            if (fieldname === "RecDt") {
                columns[columnIndex]['template'] = "#= (RecDt === null?' ':kendo.toString(kendo.parseDate(RecDt), 'MM/dd/yyyy'))#";
                columns[columnIndex]['width'] = "7%";
            }

            if (fieldname === "InvoiceDate" && $scope.selItem.EventTypeId == EVENT_TYPE_THIRDPARTYEXPENSEREVIEW) {
                columns[columnIndex]['template'] = "#= (InvoiceDate === null?' ':kendo.toString(kendo.parseDate(InvoiceDate), 'MM/dd/yyyy'))#";
                columns[columnIndex]['width'] = "7%";
            }

            if (fieldname === "ClaimantName" && $scope.selItem.EventTypeId == EVENT_TYPE_MATTERREQSETUP) {
                columns[columnIndex]['template'] = "<a  href=\"\\#\" onclick='CreateNewMatter(#=ClaimantId#); return false;'>#=ClaimantName#</a>";
                columns[columnIndex]['width'] = "12%";
            }

            if (fieldname === "MatterId" && $scope.selItem.EventTypeId != EVENT_TYPE_THIRDPARTYEXPENSEREVIEW && $scope.selItem.EventTypeId != EVENT_TYPE_INVOICEREVIEW) {
                columns[columnIndex]['template'] = "<a  href=\"\\#\" onclick='MatterSelection(#=MatterId#," + $scope.selItem.EventTypeId + ",this); return false;'>#=MatterId#</a>";
                columns[columnIndex]['width'] = "5%";
            }
            if (fieldname === "InvoiceId" && $scope.selItem.EventTypeId == EVENT_TYPE_THIRDPARTYEXPENSEREVIEW) {
                columns[columnIndex]['template'] = "<a  href=\"\\#\" onclick='InvoicethirdParty(#=MatterId#,#=InvoiceId#," + $scope.selItem.EventTypeId + ",this); return false;'>#=InvoiceId#</a>";
                columns[columnIndex]['width'] = "5%";
            }

            if (fieldname === "InvoiceId" && $scope.selItem.EventTypeId == EVENT_TYPE_INVOICEREVIEW) {
                columns[columnIndex]['template'] = "<a  href=\"\\#\" onclick='InvoiceforReview(#=MatterId#," + $scope.selItem.EventTypeId + ",this); return false;'>#=MatterId#.#=InvoiceId#</a>";
                columns[columnIndex]['width'] = "7%";
            }

            if (fieldname === "MatterName" && $scope.selItem.EventTypeId == EVENT_TYPE_THIRDPARTYEXPENSEREVIEW && $scope.selItem.EventTypeId != EVENT_TYPE_INVOICEREVIEW) {

                columns[columnIndex]['template'] = "<a  href=\"\\#\" onclick='MatterSelection(#=MatterId#," + $scope.selItem.EventTypeId + ",this); return false;'>#=MatterName#</a>";
                columns[columnIndex]['width'] = "15%";
            }

            if (fieldname === "BudgetAmount" || fieldname === "AuthoredBy" || fieldname === "Total" || fieldname === "RowNum" || fieldname === "ResponsibleParty") {
                columns[columnIndex]['hidden'] = true;
            }
            if (fieldname === "MatterName" && $scope.selItem.EventTypeId != EVENT_TYPE_THIRDPARTYEXPENSEREVIEW) {
                columns[columnIndex]['width'] = "15%";
            }
            if (fieldname === "Subject" && $scope.selItem.EventTypeId == EVENT_TYPE_NOTEREVIEW) {
                columns[columnIndex]['template'] = "<a  href=\"\\#\" onclick='MatterSelection(#=MatterId#," + $scope.selItem.EventTypeId + ",this); return false;'>#=Subject#</a>";
            }
            columnIndex++;
        }
        if (columnIndex > 0) {
            columns[columnIndex] = {
                template: "<input  type='checkbox' class='checkbox'  #=isChecked?'checked':''#></input>",
                field: "",
                title: "",
                width: "1%",
                hidden: ($scope.selItem.EventTypeId === 113) || ($scope.selItem.EventTypeId === 77) || ($scope.selItem.EventTypeId === 177) ? true : false,
            };
        }
        return columns;
    };

    $("#btnSelectAll").on("click", function () {
        if ($scope.isAllSelected) {
            $scope.isAllSelected = false;
            $("#btnSelectAll").html('Select All');
            data = [];
            var grid = $("#todoGrid").data("kendoGrid");
            var allRows = $("#todoGrid").data("kendoGrid").items();
            var uidcurrent = "";
            $.each(allRows, function (index, value) {
                uidcurrent = $("#todoGrid").data("kendoGrid").dataItem(value).uid;
                grid.table.find("[data-uid=" + uidcurrent + "]").removeClass("k-state-selected");
                $(value).find(".checkbox").prop('checked', false);
            });
        }
        else {
            $scope.isAllSelected = true;
            $("#btnSelectAll").html('Unselect All');
            data = [];
            var grid = $("#todoGrid").data("kendoGrid");
            var allRows = $("#todoGrid").data("kendoGrid").items();
            var uidcurrent = "";
            $.each(allRows, function (index, value) {
                data.push($("#todoGrid").data("kendoGrid").dataItem(value).EventId);
                uidcurrent = $("#todoGrid").data("kendoGrid").dataItem(value).uid;
                grid.table.find("[data-uid=" + uidcurrent + "]").addClass("k-state-selected");
                $(value).find(".checkbox").prop('checked', true);
            });
        }
    });

    $("#btnClear").on("click", function () {
        if (data.length > 0) {

            if ($scope.selItem.EventTypeId != EVENT_TYPE_NOTEREVIEW)
                $scope.TodoNrrFlag = false;

            $.ajax({
                url: updateAPIURLWithData(deleteTodosAPI, {
                    eventTypeId: $scope.type,
                    newFlag: $scope.TodoNrrFlag,
                    todoList: data.join(",")
                }),
                type: "Post",
                dataType: "json",
                success: function (result) {
                    showLssNotification('', 'Data deleted successfully', 'success');
                    $scope.TodoNrrFlag = true;
                    $scope.loadGrid(result);
                    updateCats();
                    data = [];
                    $("#btnSelectAll").html('Select All');
                    $scope.isAllSelected = false;
                },
                error: function (result) {
                    $scope.TodoNrrFlag = true;
                    alert(result);
                }
            });
        }
    });

    $scope.loadGrid = function (result) {
        localStorageService.add("InvRevAnaMsg", $scope.Labels.InvRevANAMsg);
        localStorageService.add("InvoiceReviewDetailsMsg", $scope.Labels.InvoiceReviewDetailsMsg);
        localStorageService.add("lblLegalSolutionSuite", $scope.Labels.LegalSolutionsSuite);
        commonLssService.ToDoCatId = $scope.selItem.EventTypeId;
        var gridOld = $("#todoGrid").data("kendoGrid");
        if (gridOld) gridOld.destroy();
        $("#todoGrid").empty();
        var gridConfig = jQuery.extend({}, commonLssService.lssGridConfig('LSS ToDo Grid Export', 'todoGrid'));
        var grid = $("#todoGrid").data("kendoGrid");
        var rowsPerSize = 100;
        var pageNumber = 1;
        if (grid != undefined) {
            rowsPerSize = grid.dataSource.options.pageSize
            pageNumber = grid.dataSource._page;
        }
        gridConfig.dataSource = {
            requestStart: todoGridProgressStartLoading,
            requestEnd: todoGridProgressStopLoading,
            transport: {
                read: function (options) {
                    $scope.sortOrderData = "";
                    $scope.gridFilterData = "";
                    if (options.data.sort != undefined && options.data.sort.length != 0) {
                        $scope.sortColumn(options.data.sort);
                    }
                    if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                        $scope.gridFilterData = $scope.GetGridFilterData(options.data.filter.filters);
                    }
                    if ($scope.sortOrderData == "") {
                        $scope.sortOrderData = 'null';
                    }
                    if ($scope.gridFilterData == "") {
                        $scope.gridFilterData = 'null';
                    }

                    $.ajax({
                        url: todosAPI,
                        type: 'POST',
                        contentType: 'application/json; charset=utf-8',
                        dataType: "json",
                        data: JSON.stringify({
                            eventTypeId: $scope.selItem.EventTypeId,
                            newFlag: $scope.TodoNrrFlag,
                            pageNumber: options.data.page,
                            rowsPerSize: options.data.pageSize,
                            sortOrder: $scope.sortOrderData,
                            filterData: $scope.gridFilterData
                        }),
                        async: false,
                        cache: false,
                        success: function (result) {
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                            data = [];
                            options.success(result);
                            $("#btnSelectAll").html('Select All');
                            $scope.isAllSelected = false;
                        },
                        error: function (result) {
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                        }
                    });
                }
            },
            serverPaging: true,
            serverSorting: true,
            serverFiltering: localStorageService.get("userProfileData").CompanyTypeCode === 'D' ? true : false,
            autobind: true,
            schema: {
                parse: function (response) {
                    for (var i = 0; i < response.length; i++) {
                        if (response[i]["MatterId"] !== null) {
                        }
                        for (fieldName in response[i]) {
                            if (typeof response[i][fieldName] == "string" && kendo.parseDate(response[i][fieldName])) {
                                response[i][fieldName] = kendo.toString(response[i][fieldName], "d");
                            }
                        }
                        if (response[i]["EventId"] !== null) {
                            response[i]["Clear"] = "<input type='checkbox' id='" + response[i]["EventId"] + "' class='todoClear' #=isChecked?'checked':''#></input>";
                        }
                        if (!response[i]["isChecked"]) {
                            response[i]["isChecked"] = false;
                        }
                    }
                    return response;
                },
                model: {
                    id: "",
                    fields: {
                        MatterId: { type: "string" },
                        ClaimantId: { type: "number" },
                        DueDt: { type: "date" },
                        LastUpdatedDtm: { type: "date" },
                        RecDt: { type: "date" },
                        BudgetAmount: { type: "number", format: "{0:n2}" },
                        Amount: { type: "number", format: "{0:n2}" },
                        DatePosted: { type: "date" },
                        InvoiceDate: { type: "date" },
                    }
                },
                total: function (response) {
                    if (response == null || response.length == 0) {
                        return 0;
                    }
                    else {
                        if (response[0].Total == undefined)
                            return response.length;
                        else
                            return response[0].Total;
                    }
                }
            },
        };

        gridConfig.columns = getColumns(result);
        var grid = $("#todoGrid").kendoGrid(gridConfig).data("kendoGrid");
        var exportFlag = false;

        $("#todoGrid").data("kendoGrid").bind("excelExport", function (e) {
            var colToHide = e.sender.columns.length - 1;
            if (!exportFlag) {
                e.sender.hideColumn(colToHide);
                e.preventDefault();
                exportFlag = true;
                setTimeout(function () {
                    e.sender.saveAsExcel();
                });
            } else {
                e.sender.showColumn(colToHide);
                exportFlag = false;
            }
        });

        commonLssService.SetColumnOrderFromCriteria('todoGrid');
        grid.table.on("click", ".checkbox", selectRow);

        function selectRow() {
            var checked = this.checked,
                row = $(this).closest("tr"),
                grid = $("#todoGrid").data("kendoGrid"),
                dataItem = grid.dataItem(row);

            if (checked == false) {
                row.removeClass('k-state-selected');
                data.splice(data.indexOf(dataItem.EventId), 1);
            }

            if (checked == true) {
                row.addClass('k-state-selected');
                data.push(dataItem.EventId);
            }

            //dataItem.set('isChecked', $(this).is(':checked'));

            if ($scope.checkBoxes[dataItem.EventId])
                $scope.checkBoxes[dataItem.EventId] = checked;
        };

        if ($scope.selItem.EventTypeId == EVENT_TYPE_THIRDPARTYEXPENSEREVIEW || $scope.selItem.EventTypeId == EVENT_TYPE_INVOICEREVIEW ||
            $scope.selItem.EventTypeId == INVOICES_FAILED_FORPAYMENT_INSUFFRESERVES) {
            $scope.ShowClearButton = false;
        }
        else {
            $scope.ShowClearButton = true;
        }

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    function todoGridProgressStopLoading() {
        $timeout(function () {
            var gridElement = $("#todoGrid");
            kendo.ui.progress(gridElement, false);
        }, 500);
    };

    function todoGridProgressStartLoading() {
        var gridElement = $("#todoGrid");
        kendo.ui.progress(gridElement, true);
    };

    function updateCats() {
        var flag = localStorageService.get("NotificationFlag");
        localStorageService.remove("NotificationFlag")
        $("#calendar").empty();
        $.ajax({
            url: todoCatsAPI,
            dataType: "json",
            success: function (result) {
                if (!$scope.$$phase) {
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply(function () {
                            $scope.cats = result;

                            if (($scope.prevSelectedTypeId != null) && ($scope.prevSelectedTypeId != 'undefined')) {
                                var itemToSelect = $scope.cats.Miscellaneous.filter(function (obj) {
                                    return obj.EventTypeId == $scope.prevSelectedTypeId;
                                });

                                if (itemToSelect.length == 0) {
                                    itemToSelect = $scope.cats.Review.filter(function (obj) {
                                        return obj.EventTypeId == $scope.prevSelectedTypeId;
                                    });
                                }

                                $scope.changeGrid(itemToSelect[0]);
                                $scope.selItem = itemToSelect[0];
                            }
                            else if (!$scope.type) {
                                if ($scope.cats.Miscellaneous.length > 0) {
                                    if (flag == "Y") {
                                        $scope.changeGrid($scope.cats.Miscellaneous[2]);
                                        $scope.selItem = $scope.cats.Miscellaneous[2];
                                    }
                                    else {
                                        $scope.changeGrid($scope.cats.Miscellaneous[0]);
                                        $scope.selItem = $scope.cats.Miscellaneous[0];
                                    }
                                }
                            }

                            var dates;

                            for (cat in $scope.cats.Calendar) {
                                if ($scope.cats.Calendar[cat].EventTypeId == EVENT_TYPE_CALENDARREVIEW_FUTURE) {
                                    dates = $scope.cats.Calendar[cat].Dates;
                                    break;
                                }
                            }

                            $("#calendar").kendoCalendar({
                                value: new Date(),
                                dates: dates,
                                month: {
                                    // template for dates in month view
                                    content: '# if (isInArray(data.date, data.dates)) { #' +
                                        '<div class="todoDay">#= data.value #</div>' +
                                        '# } else if (isInArray(data.date, [new Date])) { #' +
                                        '<div class="todoToday">#= data.value #</div>' +
                                        '# } else { #' +
                                        '#= data.value #' +
                                        '# } #'
                                },
                                footer: "Today - #=kendo.toString(data, 'd') #"
                            });
                            $(".todoDay").on("click", function () {
                                $("#title").text("Future Activities");
                                updateGrid(61);
                            });
                            $(".todoToday").on("click", function () {
                                $scope.changeGrid({ Description: "Calendar To Do for Today", EventTypeId: EVENT_TYPE_CALENDARREVIEW });
                            });
                        });
                    }
                }
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    var ComBackFromNotePage = localStorageService.get("ComBackFromNotePage");
    localStorageService.remove("ComBackFromNotePage");
    if (ComBackFromNotePage != null) {
        var NotereviewforBack = localStorageService.get("NotereviewforBack");
        localStorageService.remove("NotereviewforBack");
        $scope.prevSelectedTypeId = NotereviewforBack.EventTypeId;
        $scope.changeGrid({ Description: NotereviewforBack.Description, EventTypeId: NotereviewforBack.EventTypeId });
    }

    var ReturnFromInvoice = localStorageService.get("InvoiceFromToDo");
    localStorageService.remove("InvoiceFromToDo");
    if (ReturnFromInvoice == "Y") {
        $scope.prevSelectedTypeId = EVENT_TYPE_INVOICEREVIEW;
        $scope.changeGrid({ Description: "Invoices For Review", EventTypeId: EVENT_TYPE_INVOICEREVIEW });
    }

    $scope.GridSortData = [
        { key: "Amount", Value: "budget_amount" },
        { key: "AuthoredBy", Value: "author" },
        { key: "BudgetAmount", Value: "budget_amount" },
        { key: "ClaimantId", Value: "claimant_id" },
        { key: "ClaimantName", Value: "claimant_name" },
        { key: "ClaimNumber", Value: "claim_number" },
        { key: "ClaimRep", Value: "claim_rep" },
        { key: "ClaimRepName", Value: "claim_rep_name" },
        { key: "CustReferenceNo", Value: "cust_reference_no" },
        { key: "DatePosted", Value: "noteDate" },
        { key: "Description", Value: "file_description" },
        { key: "DocumentName", Value: "docman_name" },
        { key: "DueDt", Value: "due_dt" },
        { key: "EmpId", Value: "empId" },
        { key: "EventId", Value: "event_id" },
        { key: "EventTypeId", Value: "event_type_id" },
        { key: "FileName", Value: "file_name" },
        { key: "FirmId", Value: "firm_id" },
        { key: "FirmName", Value: "firm_name" },
        { key: "Firm", Value: "firm_name" },
        { key: "Folder", Value: "folder" },
        { key: "InvoiceId", Value: "invoice_id" },
        { key: "InvoiceDate", Value: "Invoice_date" },
        { key: "LastUpdatedDtm", Value: "last_updated_dtm" },
        { key: "MatterId", Value: "matter_id" },
        { key: "MatterName", Value: "matter_name" },
        { key: "NoteId", Value: "noteId" },
        { key: "NotesType", Value: "noteDesc" },
        { key: "ResponsibleParty", Value: "responsible_party" },
        { key: "RowNum", Value: "RowNum" },
        { key: "RowNumber", Value: "row_number" },
        { key: "Subject", Value: "subject" },
        { key: "ToDoDesc", Value: "toDoDesc" },
        { key: "ToDoListDesc", Value: "to_do_list_desc" },
        { key: "Total", Value: "Total" },
        { key: "Type", Value: "doc_type_desc" },
        { key: "TypeId", Value: "typeId" },
        { key: "CurrentMilestone", Value: "current_milestone" },
        { key: "DaysPending", Value: "days_pending" },
        { key: "LawFirm", Value: "law_firm" },
        { key: "RecDt", Value: "Rec_Dt" },
    ];

    $scope.sortColumn = function (sortData) {
        if (sortData.length != 0) {
            for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                if ($scope.GridSortData[i].key.toUpperCase() === sortData[0].field.toUpperCase()) {
                    if ($scope.selItem.EventTypeId == EVENT_TYPE_INVOICEREVIEW && sortData[0].field == 'InvoiceId') {
                        $scope.value = 'matter_invoice_id';
                    }
                    else {
                        $scope.value = $scope.GridSortData[i].Value;
                    }
                    break;
                }
            }
            $scope.sortOrderData = ' ORDER BY ' + $scope.value + " " + sortData[0].dir + ' ';
        }
    };

    $scope.GetGridFilterData = function (filterData) {
        var gridFilter = [];
        if (filterData) {
            if (filterData.length > 0) {
                $.each(filterData, function (field, fValue) {
                    var field = $scope.GetGridFieldName(fValue['field']);
                    var isDate = false;
                    var isNumber = false;

                    if (filterData[0].field == "InvoiceDate" || filterData[0].field == "due_dt" || filterData[0].field == "last_updated_dtm" || filterData[0].field == "Rec_Dt") {
                        filterData[0].value = kendo.toString(kendo.parseDate(filterData[0].value, "yyyy/MM/dd"), "MM/dd/yyyy");
                    }
                    gridFilter.push({ field: field, operators: fValue['operator'], value: fValue['value'] })
                });
                return gridFilter;
            }
        }
        return null;
    };

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case "Amount":
                return "budget_amount";
            case "AuthoredBy":
                return "author";
            case "BudgetAmount":
                return "budget_amount";
            case "ClaimantId":
                return "claimant_id";
            case "ClaimantName":
                return "claimant_name";
            case "ClaimNumber":
                return "claim_number";
            case "ClaimRep":
                return "claim_rep";
            case "CustReferenceNo":
                return "cust_reference_no";
            case "DatePosted":
                return "noteDate";
            case "DueDt":
                return "due_dt";
            case "EmpId":
                return "empId";
            case "EventTypeId":
                return "event_type_id";
            case "FirmId":
                return "firm_id";
            case "FirmName":
                return "firm_name";
            case "Firm":
                return "firm_name";
            case "InvoiceId":
                return "invoice_id";
            case "InvoiceDate":
                return "Invoice_date";
            case "LastUpdatedDtm":
                return "last_updated_dtm";
            case "MatterId": return "matter_id";
            case "MatterName": return "matter_name";
            case "NoteId": return "noteId";
            case "NotesType": return "noteDesc";
            case "ResponsibleParty": return "responsible_party";
            case "RowNum": return "RowNum";
            case "Subject": return "subject";
            case "ToDoDesc": return "toDoDesc";
            case "ToDoListDesc": return "to_do_list_desc";
            case "Total": return "Total";
            case "TypeId": return "typeId";
            case "CurrentMilestone": return "current_milestone";
            case "DaysPending": return "days_pending";
            case "LawFirm": return "law_firm";
            case "RecDt": return "Rec_Dt";
        }
    };
}]);

function MatterSelection(matterId, categoryId, cell) {
    var dataItem = $("#todoGrid").data("kendoGrid").dataItem($(cell).closest("tr"));

    switch (categoryId.toString()) {
        case EVENT_TYPE_LAWFIRMPENDING:
        case EVENT_TYPE_LAWFIRMTODAY:
        case EVENT_TYPE_LAWFIRMOVERDUE:
            switch (dataItem.EventTypeId) {
                case EVENT_TYPE_MATTEREMAILASGNSENT:
                    var _matOccId = $.ajax({
                        url: getOccurrenceIdUsingMatterIdAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            matterId: matterId
                        },
                        async: false,
                    }).responseText.replace(/['"]+/g, '');
                    localStorageService.add("AcceptMatPA", "Y");
                    window.location.href = returnFullUrl('/Matter/Matter/sfad?e=' + profileData.EnvId + '&m=' + matterId + '&o=' + _matOccId);
                    break;
                case EVENT_TYPE_MATTERREQICAR:
                case EVENT_TYPE_ICARCONSULT:
                case EVENT_TYPE_ICARUPDATE:
                    localStorageService.add("EventTypeId", dataItem.EventTypeId);
                    if (dataItem.ToDoListDesc == "Matter Requiring Staffing") {
                        localStorageService.add("PanelId", "Staffing");
                    }
                    else if (dataItem.ToDoListDesc == "Matter Requiring Budget") {
                        localStorageService.add("PanelId", "Budget");
                    }
                    else {
                        localStorageService.add("PanelId", "CaseAssesment");
                    }
                    window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId);
                    break;
                case EVENT_TYPE_STAFFCONSULT:
                case EVENT_TYPE_STAFFCHNGCONSULT:
                case EVENT_TYPE_STAFFUPDATE:
                    localStorageService.add("EventTypeId", dataItem.EventTypeId);
                    localStorageService.add("PanelId", "Staffing");
                    window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId);
                    break;
                case EVENT_TYPE_MATTERBUDGET:
                case EVENT_TYPE_BUDGETCONSULT:
                case EVENT_TYPE_BUDGETCHNGCONSULT:
                case EVENT_TYPE_BUDGETUPDATE:
                    localStorageService.add("EventTypeId", dataItem.EventTypeId);
                    localStorageService.add("PanelId", "Budget");
                    window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId + ",NOPOPUP");
                    break;
                case EVENT_TYPE_SUITAPPROACHINGTRIALREPORT:
                    localStorageService.add("EventTypeId", dataItem.EventTypeId);
                    localStorageService.add("PanelId", "ApproachTrailRpt");
                    window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId);
                    break;
            }
            break;
        case EVENT_TYPE_DOCREVIEW:
            localStorageService.add("EventTypeId", dataItem.EventTypeId);
            localStorageService.add("PanelId", "DocumentManagement");
            window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId);
            break;
        case EVENT_TYPE_NOTEREVIEW:
            switch (dataItem.NoteCd) {
                case 'BUD':
                case 'FEE':
                case 'PHA':
                case 'EXP':
                case 'PLN':
                case 'COE':
                case 'MAT':
                case 'STL':
                case 'STF':
                case 'SAT':
                case 'TSK':
                case 'FEX':
                case 'EXW':
                default:
                    localStorageService.add("NotesType", "Notes");
                    localStorageService.add("MatterId", matterId);
                    sessionStorage.setItem("MatterId", matterId);
                    sessionStorage.setItem("MatterName", dataItem.MatterName);
                    sessionStorage.setItem("ClaimRep", dataItem.ClaimRep);
                    sessionStorage.setItem("ClaimNumber", "");
                    localStorageService.add("FirmId", dataItem.FirmId);
                    localStorageService.add("RedirectTODO", "Y");
                    localStorageService.add("NotesId", dataItem.NoteId);
                    window.location.href = returnFullUrl("Matter/Matter/Notes");
                    break;
            }
            break;
        case EVENT_TYPE_MATTERREQASSIGN:
        case EVENT_TYPE_MATTERREQEMAIL:
        case EVENT_TYPE_MATTERREASSIGN:
        case EVENT_TYPE_NPMATTERREQAUDASSIGN:
            localStorageService.add("EventTypeId", dataItem.EventTypeId);
            window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId);
            break;
        case EVENT_TYPE_ICARREVIEW:
            localStorageService.add("EventTypeId", dataItem.EventTypeId);
            localStorageService.add("PanelId", "CaseAssesment");
            window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId);
            break;
        case EVENT_TYPE_STAFFINGREVIEWINIT:
        case EVENT_TYPE_STAFFINGREVIEWCHNG:
            localStorageService.add("EventTypeId", dataItem.EventTypeId);
            localStorageService.add("PanelId", "Staffing");
            window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId);
            break;
        case EVENT_TYPE_BUDGETREVIEWINIT:
        case EVENT_TYPE_BUDGETREVIEW:
        case EVENT_TYPE_BUDGET_REQ_REV_NEXT_APPROVER:
            localStorageService.add("EventTypeId", dataItem.EventTypeId);
            localStorageService.add("PanelId", "Budget");
            window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId + ",NOPOPUP");
            break;
        case EVENT_TYPE_CALENDARREVIEW:
        case EVENT_TYPE_CALENDARREVIEW_FUTURE:
        case EVENT_TYPE_CALENDARREVIEW_GLOBAL:
            localStorageService.add("EventTypeId", dataItem.EventTypeId);
            localStorageService.add("PanelId", "Calendar");
            localStorageService.add("CalendarDate", kendo.toString(dataItem.DueDt, "MM/dd/yyyy"));
            window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + "," + dataItem.FirmId);
            break;
        case EVENT_TYPE_THIRDPARTYEXPENSEREVIEW:
            window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + matterId + ",0");
            break;
    }
}

function CreateNewMatter(Claimantid) {
    window.location = returnFullUrl("Matter/Matter/NewMatter/TODO," + Claimantid);
}

function isInArray(date, dates) {
    for (var idx = 0, length = dates.length; idx < length; idx++) {
        var d = new Date(dates[idx]);
        if (date.getFullYear() == d.getFullYear() &&
            date.getMonth() == d.getMonth() &&
            date.getDate() == d.getDate()) {
            return true;
        }
    }
    return false;
}

function InvoicethirdParty(MatterId, ExpenseId, categoryId, cell) {
    window.location.href = returnFullUrl("Invoice/ThirdPartyExpense/" + MatterId + "," + ExpenseId);
}

function checkLockedInvoices(InvId) {
    var InvoiceLockedById = 0;
    var InvoiceLockedBy = "";
    var InvoiceId = 0;
    var showMsg = "";
    InvoiceId = InvId;
    if (InvoiceId != 0) {
        $.ajax({
            url: getInvoiceLockedByIdAPI,
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                InvoiceId: InvoiceId
            },
            async: false,
            success: function (result) {
                InvoiceLockedById = result.CHECKED_OUT_BY_ID;
                InvoiceLockedBy = result.CHECKED_OUT_BY;
            }
        });
    }

    if (InvoiceLockedById != 0) {
        if (InvoiceLockedById == localStorageService.get("userProfileData").EmployeeId) {
            return true;
        }
        else {
            showMsg = 'Invoice ' + InvoiceId + ' has been checked out by: ' + InvoiceLockedBy + "<br/>";
            showLssNotification(localStorageService.get("lblLegalSolutionSuite"), showMsg, 'danger');
            return false;
        }
    }
    else {
        return true;
    }
}

function InvoiceforReview(MatterId, categoryId, cell) {
    var dataItem = $("#todoGrid").data("kendoGrid").dataItem($(cell).closest("tr"));
    var retrunVal = false;
    if (dataItem.HasAccess == 'Y') {
        retrunVal = checkLockedInvoices(dataItem.InvoiceId);
        if (retrunVal) {
            if (dataItem.CurrentMilestone !== "FIN")
                window.location.href = returnFullUrl("Invoice/InvoicePhasesLineItems/?fromTodo=Y&MatterId=" + dataItem.MatterId + "&MatterName=" + encodeURIComponent(dataItem.MatterName) + "&ClaimNumber=" + dataItem.CustReferenceNo + "&InvoiceId=" + dataItem.InvoiceId + "&PhaseCd=" + dataItem.CurrentMilestone + "&InvMilestone=" + dataItem.InvMilestone);
            else
                showLssMessage(localStorageService.get("lblLegalSolutionSuite"), localStorageService.get("InvoiceReviewDetailsMsg"));
        }
    } else
        showLssMessage(localStorageService.get("lblLegalSolutionSuite"), "You don't have permission to access this Invoice");
}
