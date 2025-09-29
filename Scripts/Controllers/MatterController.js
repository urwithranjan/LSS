lssMvcApp.controllerProvider.register("MatterCtrl", ['$scope', 'commonLssService', '$location', function ($scope, commonLssService, $location) {
    updateTokens();
    commonLssService.setTitle("Matter");
    $scope.$on("$locationChangeStart", function (event) {
        if (commonLssService.getTarget().includes("MatterInfo")) {
            localStorageService.add("cDirty", 'false');
        }
        if (typeof ($scope.frmMatterCtrl) != 'undefined')
            confirmLeavePage(event, $scope.frmMatterCtrl.$dirty, commonLssService.getTarget())
    });

    $scope.ParentCompanyName = "";
    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
        },
        error: function (result) {
        }
    });

    var isSSOtrue = false;
    $scope.ssoClaimNo = localStorageService.get("ssoClaimNo");
    if ($scope.ssoClaimNo !== null && $scope.ssoClaimNo !== "") {
        isSSOtrue = true;
        localStorageService.remove("ssoClaimNo");
        setTimeout(function () {
            $('#claimno').val($scope.ssoClaimNo);
            //if ($scope.ParentCompanyName.indexOf("METROPOLITAN") <= -1) { CHG reported it as issue jira LSS-10053
                $scope.loadMatterGrid();
            //} CHG reported it as issue jira LSS-10053
        });
    }

    $scope.ssoMatterId = localStorageService.get("ssoMatterId");
    if ($scope.ssoMatterId !== null && $scope.ssoMatterId !== "") {
        isSSOtrue = true;
        localStorageService.remove("ssoMatterId");
        setTimeout(function () {
            $('#matterid').val($scope.ssoMatterId);
            $scope.loadMatterGrid();
        });
    }

    commonLssService.updateFieldSettingsWithMatterInfo("", "");

    var isDefaultSearch = true;
    var filterVisible = true;
    $scope.SelectAllStatus = "NONE";
    var isFindClicked = false;
    var gridsortColumn;
    $scope.RedirectToMatter = "N";
    $scope.showGrid = false;
    $scope.showMessage = true;
    $scope.currentCompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.disableLawfirm = ($scope.currentCompanyTypeCode === 'L');
    $scope.disableLawfirmComboBox = ($scope.currentCompanyTypeCode === 'L');
    $scope.isGroupingShowed = false;
    $scope.disableMyMatters = true;
    $scope.disableReopenMatter = false;
    if ($scope.currentCompanyTypeCode == "L" ) {
        $scope.disableReopenMatter = true;
    }
    else {
        $('#ReopenMatter').css('opacity', '.5');
    }

    $scope.isdashboardvisible = false;
    if (localStorageService.get("userProfileData").UserGroupCode == 'CLAIM REP') {
        $scope.isdashboardvisible = true;
    }
    //var panelMSBar = $("#mattersearchpanelbar").kendoPanelBar().data("kendoPanelBar");
    $scope.Return = localStorageService.get("MReturn");
    localStorageService.add("ReturnPage", "Matter/Matter/");
    $("#caselevel").val("");
    $scope.Labels = commonLssService.getCurrentLabels();
    SetFocus('mattername', 500, 1);
    $scope.OpenDashboard = function () {
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/MatterDashboard.html?POPUP=true";
        commonLssService.showInModalWindow($("#dlgMatterdashboard"), $scope.dlgMatterdashboard, "Case Summary", _url, $(window).width() - 400 + "px", $(window).height() - 300 + "px", null, null);
    }

    

    // Start: Get My Matters Enable/Disable Indicator
    $scope.getMyMattersEnableInd = function () {
        $.ajax({
            url: getMaintenanceProcessOptsAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                userGrpId: localStorageService.get("userProfileData").UserGroupId,
                sPageLoc: "../CM/CmMatterSelect.aspx?type=MatterCM",
            },
            dataType: "json",
            async: false,
            success: function (result) {
                var i = 0;
                var flag = 0;
                result = JSON.parse(angular.toJson(result.Table));
                if ($scope.currentCompanyTypeCode === 'D') {
                    if (localStorageService.get("userProfileData").UserGroupCode.toUpperCase().startsWith("CLAIM")) {
                        $scope.disableLawfirm = false;
                        $scope.disableMyMatters = false;

                        if (localStorageService.get("userProfileData").UserGroupCode.toUpperCase().startsWith("CLAIM REP")) {
                            if (result.length > 0) {
                                for (i = 0; i < result.length; i++) {
                                    if (result[i].function_key.toUpperCase() == "ALLOW_MY_MATTERS") {
                                        $scope.disableLawfirm = true;
                                        $scope.disableMyMatters = false;
                                        flag = 1;
                                    }
                                }
                                if (flag == 0) {
                                    $scope.disableMyMatters = false;
                                    $scope.disableLawfirm = false;
                                }
                            }
                            else {
                                if (($scope.ParentCompanyName.trim().toUpperCase() === "HUNT INSURANCE")) { //LSS 9270 client request to revert the changes || ($scope.ParentCompanyName.trim().toUpperCase() === "ODYSSEY RE")) {
                                    $scope.disableMyMatters = false;
                                }
                                else { $scope.disableMyMatters = true; }

                                $scope.disableLawfirm = true;
                            }

                        }
                    }
                    else if (localStorageService.get("userProfileData").UserGroupCode.toUpperCase().startsWith("ADMINISTRATOR") && (($scope.ParentCompanyName.trim().toUpperCase() === "HUNT INSURANCE"))) { //LSS 9270 client request to revert the changes || ($scope.ParentCompanyName.trim().toUpperCase() === "ODYSSEY RE"))) {
                        if (result.length > 0) {
                            for (i = 0; i < result.length; i++) {
                                if (result[i].function_key.toUpperCase() == "ALLOW_MY_MATTERS") {
                                    $scope.disableLawfirm = true;
                                    $scope.disableMyMatters = false;
                                    flag = 1;
                                }
                            }
                            if (flag == 0) {
                                $scope.disableMyMatters = false;
                                $scope.disableLawfirm = false;
                            }
                        }
                        else {
                            $scope.disableMyMatters = false;
                            if ($scope.ParentCompanyName.trim().toUpperCase() === "HUNT INSURANCE") { $scope.disableLawfirm = false; }
                            else { $scope.disableLawfirm = true; }
                        }
                    }
                    else {
                        $scope.disableLawfirm = false;
                        $scope.disableMyMatters = true;
                    }
                }
                else {
                    if ($scope.ParentCompanyName.trim().toUpperCase() === "HUNT INSURANCE") { $scope.disableLawfirm = false; }
                    else { $scope.disableLawfirm = true; }
                    $scope.disableLawfirmComboBox = true;
                    $scope.disableMyMatters = true;
                }
            },
            error: function (result) {
            }
        });
    };

    $scope.getMyMattersEnableInd();

    // End: Get My Matters Enable/Disable Indicator

    $scope.MatterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Search Grid Export', 'theGrid'));

    $scope.MatterGridOptions.dataSource = new kendo.data.DataSource({       
        transport: {
            read: {
                url: getMattersAPI,
                type: 'POST',
                contentType: "application/json",
                dataType: "json",
            },
            parameterMap: function (data, type) {
                var sort = $scope.theGrid.dataSource.sort();
                gridsortColumn = $scope.GetGridSortColumn(sort);
                $scope.gridFilter = ($scope.GetGridFilterData($scope.theGrid.dataSource.filter()));
                if (type === "read") {
                    if (isFindClicked === true) {
                        $scope.iFirstRow = 0;
                        $scope.iLastRow = data.take;
                        isFindClicked = false;
                        $scope.gridFilter = [];
                    }
                    else {
                        $scope.iFirstRow = data.skip + 1;
                        $scope.iLastRow = data.skip + data.take;
                    }
                    $scope.gridData = JSON.stringify($scope.takeGridData());
                    return $scope.gridData;
                }
            }
        },
        requestStart: function (e) {
            //console.log("request started");
        },
        requestEnd: function (e) {
            if (e.response.MatterList.length < 101) {
                localStorageService.add("Matterresult", e.response.MatterList);
            }
            if (e.response.TotalRows == 1 && $scope.RedirectToMatter == 'Y') {
                $scope.showGrid = false;
                var matIdURL = e.response.MatterList[0].MatterId;
                var firmIdURL = e.response.MatterList[0].FirmId;
                var firmNameURL = e.response.MatterList[0].FirmName;
                var MatterStatusIdURL = e.response.MatterList[0].MatterStatusId;
                $location.url("/Matter/Matter/MatterInfo/" + matIdURL + "," + firmIdURL + ",NOPOPUP," + MatterStatusIdURL + "/");
                //$location.url("/Matter/Matter/MatterInfo/" + matIdURL + "," + firmIdURL + ",NOPOPUP" + "," + firmNameURL + "/");
                //window.location = returnFullUrl("/Matter/Matter/MatterInfo/" + matIdURL + "," + firmIdURL + ",NOPOPUP" + "," + firmNameURL + "/");
            } else if (e.response.TotalRows == 0 && isSSOtrue) {
                isSSOtrue = false;
                //localStorageService.add('ssoClaimNo', $scope.ssoClaimNo);
                localStorageService.remove("ssoClaimNo");
                $location.url("/Matter/Matter/NewMatter/");
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();

                }
            }
        },
        pageSize: $scope.MatterGridOptions.pageable.pageSize,
        serverPaging: true,
        serverFiltering: true,
        schema: {
            data: "MatterList",
            model: {
                id: "",
                fields: {
                    MatterId: { editable: false, nullable: false, type: "number" },
                    Reserve: { editable: false, nullable: false, type: "number", format: "{0:c}" },
                    Paid: { editable: false, nullable: false, type: "number", format: "{0:c}" },
                    MatterName: { editable: false, nullable: true, type: "string" },
                    TrialDate: { editable: false, nullable: true, type: "date" },
                    FirmName: { editable: false, type: "string" },
                    //FirmId: { editable: false, type: "string" },
                    ClaimNumber: { editable: false, type: "string" },
                    Division: { editable: false, type: "string" },
                    LOB: { editable: false, type: "string" },
                    Venue: { editable: false, type: "string" },
                    AgeofCase: { editable: false, type: "number" },
                    Budget: { editable: false, type: "number", format: "{0:c}" },
                    ClaimRep: { editable: false, type: "string" },
                    EffectiveDate: { editable: false, type: "date" },
                    MatterStatus: { editable: false, type: "string" },
                    SharePct: { editable: false, type: "number", format: "{0:c}" },
                    Indemnity: { editable: false, type: "number", format: "{0:c}" },
                    LatestInvoiceDate: { editable: false, nullable: true, type: "date" },
                    FileDate: { editable: false, nullable: true, type: "date" },
                    CaseTypeDesc: { editable: false, type: "string" },
                    MatterAuditor: { editable: false, type: "string" },
                    StrategyName: { editable: false, type: "string" },
                    RateEffectiveDate: { editable: false, type: "date" },
                    CatCode: { editable: false, type: "string" },
                    OpposingCounsel: { editable: false, type: "string" }
                }
            },
            total: "TotalRows",
        }
    });

    $scope.MatterGridOptions.autoBind = false;
    localStorageService.add("UpdateTemplateInd", null);
    $scope.MatterGridOptions.columns = [{ field: "MatterId", width: "3%", template: '<a href="" ng-click="onSelection(this)" class="gridlink">#=MatterId#</a>', title: "#", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
                                        { field: "MatterName", title: $scope.Labels.grdColMatterName, width: "14%", attributes: { "class": "hasTooltipMattername nowrap" } },
                                        { field: "FirmName", title: $scope.Labels.grdColFirmName, width: "14%",  attributes: { "class": "hasTooltipMattername nowrap" } },
                                        { field: "ClaimNumber", title: $scope.Labels.grdColClaimNumber, width: "6%", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
                                        { field: "Division", title: $scope.Labels.Division, width: "14%",  attributes: { "class": "hasTooltipMattername nowrap" } },
                                        { field: "LOB", title: $scope.Labels.grdColLOB, width: "7%",  attributes: { "class": "nowrap" } },
                                        { field: "Venue", hidden: true, title: $scope.Labels.grdColVenue, width: "5%" },
                                        { field: "AgeofCase", title: $scope.Labels.grdColAgeofCase, width: "4%",  attributes: { "class": "textalignright" } },
                                        { field: "Budget", title: $scope.Labels.grdColBudget, width: "4%", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}", hidden: true },
                                        { field: "Indemnity", title: $scope.Labels.grdColIndemnity, width: "4%", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}", hidden: true },
                                        { field: "Reserve", title: $scope.Labels.grdColReserve, width: "4%", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}", hidden: true },
                                        { field: "SharePct", title: $scope.Labels.grdColSharePct, width: "4%",  attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}" },
                                        { field: "Paid", title: $scope.Labels.grdColPaid, format: "{0:n2}", width: "5%", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, hidden: true },
                                        { field: "TrialDate", title: $scope.Labels.grdColTrialDate, width: "5%", template: "#= (TrialDate === null?' ':kendo.toString(kendo.parseDate(TrialDate), 'MM/dd/yyyy'))#" },
                                        { field: "ClaimRep", title: $scope.Labels.grdColClaimRep, width: "8%",  attributes: { "class": "nowrap" } },
                                        { field: "EffectiveDate", title: $scope.Labels.grdColEffDt, width: "5%", template: "#= (EffectiveDate === null?' ':kendo.toString(kendo.parseDate(EffectiveDate), 'MM/dd/yyyy'))#" },
                                        { field: "MatterStatus", title: $scope.Labels.grdColmatterStatus, width: "6%",  attributes: { "class": "hasTooltipMattername nowrap" } },
                                        { field: "LatestInvoiceDate", title: "Last Invoice Date", width: "5%", template: "#= (LatestInvoiceDate === null?' ':kendo.toString(kendo.parseDate(LatestInvoiceDate), 'MM/dd/yyyy'))#" },
                                        { field: "FileDate", title: $scope.Labels.grdColFileDate, width: "5%", template: "#= (FileDate === null?' ':kendo.toString(kendo.parseDate(FileDate), 'MM/dd/yyyy'))#" },
                                        { field: "CaseTypeDesc", hidden: true, title: "Case Type", width: "14%" },
                                        { field: "MatterAuditor", hidden: true, title: $scope.Labels.grdColAuditor, width: "10%" },
                                        { field: "CatCode", title: "Catastrophe Code", width: "10%" },
                                        { field: "OpposingCounsel", title: "Opposing Counsel", width: "10%" },
                                        { field: "StrategyName", hidden: true, title: $scope.Labels.grdColStrategy, width: "8%" },
                                        { field: "RateEffectiveDate", title: "Rate Effective Date", width: "5%", template: "#= (RateEffectiveDate === null?' ':kendo.toString(kendo.parseDate(RateEffectiveDate), 'MM/dd/yyyy'))#" }];

    $scope.MatterGridOptions.dataBound = function (e) {
        $('.k-grid-content').scrollTop('150');
        setTimeout(function () {
            $('.k-grid-content').animate({
                scrollTop: 0
            }, 100);
        }, 100);
        localStorageService.add("MSearchCount", $scope.theGrid.dataSource.total());
        commonLssService.CheckGrid('LSS Matter Search Grid Export', 'theGrid');
        if ($scope.ParentCompanyName.trim().toUpperCase() === "SWYFFT")
            this.showColumn("StrategyName");
        else
            this.hideColumn("StrategyName");

        commonLssService.lssgridDatabound('theGrid', e);
    };

    $("#theGrid").kendoTooltip({
        filter: ".k-grid-content td.hasTooltipMattername",
        position: "right",
        showOn: "mouseenter focus",
        content: function (e) {
            var dataItem = $("#theGrid").data("kendoGrid").dataItem(e.target.closest("tr"));
            var content = "<div class='textLeftAlign'>Matter Name: " + dataItem.MatterName + '<br/>';
            content = content + "Firm Name: " + dataItem.FirmName + '<br/>';
            content = content + "Division: " + dataItem.Division + '<br/>';
            content = content + "Matter Status: " + dataItem.MatterStatus + "</div>";
            return content;
        }
    }).data("kendoTooltip");
    var idField = "MatterId";
    var selectMatter = [];
    var selectedrowIndexes = [];
    MatterMulti = [];
    selectedOrders = [];
   
    $scope.MatterGridOptions.selectable = true;

        $scope.onSelection = function (event) {
            var url = "/Matter/Matter/MatterInfo/" + event.dataItem.MatterId.toString() + "," + event.dataItem.FirmId.toString() + ",NOPOPUP," + event.dataItem.MatterStatusId.toString();
            var name = EscapeSpecialChars(event.dataItem.MatterName) + " (Claim # " + event.dataItem.ClaimNumber + ")";
            commonLssService.RedirectToLocationAndEmitEvent(url, name, "MATN", "Matter", event.dataItem.MatterId);
        };

    function rowDblClick(element, item) {
            if ($(element).find('th.k-header').length == 0) {
                var url = "/Matter/Matter/MatterInfo/" + item.MatterId.toString() + "," + item.FirmId.toString() + ",NOPOPUP," + item.MatterStatusId.toString();
                window.location.href = returnFullUrl(url);
            }
        }

    $('#theGrid').on('dblclick', 'table tr', function () {
            row = this;
            var grid = $("#theGrid").data("kendoGrid");
            var item = grid.dataItem(row);
            if (item != undefined) {
                rowDblClick(row, item);
            }
        });
    var row;
    $('#theGrid').on('click', 'table tr', function () {
        row = this;
        var grid = $("#theGrid").data("kendoGrid");
        var item = grid.dataItem(row);
        if (item != undefined) {
            rowClick(row, item);
            rowselectevent(grid);
        }
    });

    function rowselectevent(grid) {
        var items = grid.items();
        items.each(function (idx, row) {
            var idValue = grid.dataItem(row).get(idField);
            if (row.className.indexOf("rowselected") >= 0) {
                selectedOrders[idValue] = true;
                if ($scope.SelectAllStatus === "SELECTALL") {
                    selectMatter.push(idValue);
                }
            } else if (selectedOrders[idValue]) {
                delete selectedOrders[idValue];
            }
        });
    }

    $scope.ReopenMatter = function () {
        if ($scope.currentCompanyTypeCode == "L") {
            return;
        }
        $.ajax({
            url: reopenClosedMatterAPI,
            data: {
                envid: localStorageService.get("userProfileData").EnvId,
                matterId: selectMatter.toString(),
                employeeId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json", autoBind: false,
            async: true,
            success: function (result) {
                RefreshMatterGrid();
            },
            error: function (result) {
                alert(result);
            }
        });
    }
    function RefreshMatterGrid() {
        $scope.showGrid = true;
        $scope.showMessage = false;
            $scope.MatterGridOptions.dataSource.page($scope.MatterGridOptions.dataSource.page());
        $scope.disableReopenMatter = false;
        $('#ReopenMatter').css('opacity', '.5');
        selectMatter = [];
        MatterMulti = [];
    }

    $scope.GetGridSortColumn = function (data) {
        if (data) {
            if (data.length != 0) {
                switch (data[0].field) {
                    case "MatterId":
                        gridsortColumn = "matter_id" + " " + data[0].dir;
                        break;
                    case "MatterName":
                        gridsortColumn = "matter" + " " + data[0].dir;
                        break;
                    case "FirmName":
                        gridsortColumn = "firm_name" + " " + data[0].dir;
                        break;
                    case "FirmId": //Check
                        gridsortColumn = "firm_id" + " " + data[0].dir;
                        break;
                    case "Division":
                        gridsortColumn = "division" + " " + data[0].dir;
                        break;
                    case "ClaimNumber":
                        gridsortColumn = "claim_number" + " " + data[0].dir;
                        break;
                    case "LOB":
                        gridsortColumn = "lob" + " " + data[0].dir;
                        break;
                    case "Venue"://Check
                        gridsortColumn = "venue" + " " + data[0].dir;
                        break;
                    case "AgeofCase":
                        gridsortColumn = "age_of_case" + " " + data[0].dir;
                        break;
                    case "Budget":
                        gridsortColumn = "budget" + " " + data[0].dir;
                        break;
                    case "Reserve":
                        gridsortColumn = "reserve" + " " + data[0].dir;
                        break;
                    case "Paid":
                        gridsortColumn = "paid" + " " + data[0].dir;
                        break;
                    case "TrialDate":
                        gridsortColumn = "trail_date" + " " + data[0].dir;
                        break;
                    case "ClaimRep":
                        gridsortColumn = "claim_rep_name" + " " + data[0].dir;
                        break;
                    case "EffectiveDate":
                        gridsortColumn = "eff_dt" + " " + data[0].dir;
                        break;
                    case "MatterStatus":
                        gridsortColumn = "CASE_STATUS_DESC" + " " + data[0].dir;
                        break;
                    case "SharePct":
                        gridsortColumn = "share_pct" + " " + data[0].dir;
                        break;
                    case "Indemnity":
                        gridsortColumn = "IndemnityAmt" + " " + data[0].dir;
                        break;
                    case "LatestInvoiceDate":
                        gridsortColumn = "latest_invoice_dt" + " " + data[0].dir;
                        break;
                    case "FileDate":
                        gridsortColumn = "FILED_DT" + " " + data[0].dir;
                        break;
                    case "CaseTypeDesc":
                        gridsortColumn = "CaseType" + " " + data[0].dir;
                        break;
                    case "MatterAuditor":
                        gridsortColumn = "MatterCreated" + " " + data[0].dir;
                        break;
                    case "CatCode":
                        gridsortColumn = "CAT_CODE" + " " + data[0].dir;
                        break;
                    case "OpposingCounsel":
                        gridsortColumn = "opposing_counsel" + " " + data[0].dir;
                        break;
                    case "StrategyName":
                        gridsortColumn = "StrategyName" + " " + data[0].dir;
                        break;
                    case "RateEffectiveDate":
                        gridsortColumn = "rate_effective_date" + " " + data[0].dir;
                        break;
                }
            }
        }
        else {
            gridsortColumn = "matter_id asc";
        }
        return gridsortColumn;
    };

    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var field = $scope.GetGridFieldName(fValue['field']);
                 var value = fValue['value'];

                    if ((data.filters[0].field == "SharePct")) {  // LSS-9408 starts
                    var SharePct = fValue['value'] / 100;
                     gridFilter.push({ field: field, operators: fValue['operator'], value: SharePct });
                    }
                    if ((data.filters[0].field == "FileDate") || data.filters[0].field == "LatestInvoiceDate" || ((data.filters[0].field == "TrialDate")) || ((data.filters[0].field == "RateEffectiveDate")) || ((data.filters[0].field == "EffectiveDate"))) {
                        value = kendo.toString(kendo.parseDate(value, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                    }
                    if (data.filters[0].field == "SharePct") {
                     gridFilter.push({ field: field, operators: fValue['operator'], value: SharePct });
                     }
                    else {
                     gridFilter.push({ field: field, operators: fValue['operator'], value: value });
                    }   // LSS-9408 ends
                });
            }
            return gridFilter;
        }
        return gridFilter;
    };

    $scope.GetGridFieldValue = function (field, value) {
        switch (field) {
            case 'TrialDate':
                return 'CAST(\'' + kendo.toString(kendo.parseDate(value, 'yyyy-MM-dd'), 'MM/dd/yyyy') + '\' AS Date)';
                break;
            case 'EffectiveDate':
                return kendo.toString(kendo.parseDate(value, 'yyyy-MM-dd'), 'MM/dd/yyyy');
                break;
            case 'LatestInvoiceDate':
                return 'CAST(\'' + kendo.toString(kendo.parseDate(value, 'yyyy-MM-dd'), 'MM/dd/yyyy') + '\' AS Date)';
                break;
            case 'FileDate':
                return kendo.toString(kendo.parseDate(value, 'yyyy-MM-dd'), 'MM/dd/yyyy');
                break;
            case 'RateEffectiveDate':
                return kendo.toString(kendo.parseDate(value, 'yyyy-MM-dd'), 'MM/dd/yyyy');
                break;
            default:
                return value;
        }
    };


    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'MatterId':
                return 'matter_id';
            case 'MatterName':
                return 'matter';
            case 'Division':
                return 'division';
            case 'ClaimNumber':
                return 'claim_number';
            case 'FirmName':
                return 'firm_name';
            case 'FirmId':
                return 'firm_id';
            case 'LOB':
                return 'lob';
            case 'Venue':
                return 'venue';
            case 'AgeofCase':
                return 'age_of_case';// added for filter age of case
            case 'Budget':
                return 'budget';
            case 'Reserve':
                return 'mc_amount';
            case 'Paid':
                return 'paid';
            case 'TrialDate':
                return 'trail_date';
            case 'ClaimRep':
                return 'claim_rep_name';
            case "EffectiveDate":
                return "CAST(eff_dt AS Date)";
            case "MatterStatus":
                return "CASE_STATUS_DESC";
            case "Division":
                return "division";
            case "SharePct":
                return "share_pct";
            case "Indemnity":
                return "IndemnityAmt";
            case 'LatestInvoiceDate':
                return 'Cast(latest_invoice_dt as Date)';
            case 'FileDate':
                return 'Cast(FILED_DT as Date)';
            case 'CaseTypeDesc':
                return 'CaseType';
            case 'MatterAuditor':
                return 'MatterCreated';
            case 'CatCode':
                return 'Cat_Code';
            case 'OpposingCounsel':
                return 'opposing_counsel';
            case 'StrategyName':
                return 'StrategyName';
            case "RateEffectiveDate":
                return "CAST(rate_effective_date AS Date)";
        }
    }

    function rowClick(element, item) {
        if ($(element).find('th.k-header').length == 0) {
            if (item.MatterStatus !== 'Closed' || $scope.currentCompanyTypeCode == "L") {
                    $(element).removeClass("k-state-selected");
            }
            else {
                scope = angular.element($('div[ng-controller="MatterCtrl"]')).scope();
                scope.SelectAllStatus = "NONE";
                var gridrows = scope.theGrid.table[0].rows;
                $(element).removeClass("k-state-selected");
                scope.selectedRow = item;
                if ($(element).hasClass("rowselected")) {
                    $(element).removeClass("rowselected");
                    for (var i = selectMatter.length - 1; i >= 0; i--) {
                        if (selectMatter[i] === item.MatterId) {
                            selectMatter.splice(i, 1);
                        }
                    }
                    for (var i = selectedrowIndexes.length - 1; i >= 0; i--) {
                        if (selectedrowIndexes[i] === element.rowIndex) {
                            selectedrowIndexes.splice(i, 1);
                        }
                    }

                }
                else {
                    localStorageService.add("SelectedMatterId", item.MatterId);
                    if (item.MatterStatus != 'Closed') {
                        $(element).addClass("rowselected");
                        if (item.MatterStatus == 'Closed')
                            SelectMatter.push(item.MatterId);
                            else {
                                MatterMulti = [];
                                selectMatter = [];
                                selectedrowIndexes = [];

                            selectedrowIndexes.push(element.rowIndex);
                            selectMatter.push(item.MatterId);
                                MatterMulti.push({
                                    MatterID: item.MatterId, MatterName: item.MatterName, firmName: item.FirmName, firmID: item.FirmId, Division: item.Division, ClaimNumber: item.ClaimNumber, AgeofCase: item.AgeofCase, SharePct: item.SharePct, TrialDate: item.TrialDate, ClaimRep: item.ClaimRep, EffectiveDate: item.EffectiveDate, MatterStatus: item.MatterStatus, LatestInvoiceDate: item.LatestInvoiceDate, FileDate: item.FileDate, RateEffectiveDate: item.RateEffectiveDate
                                });
                            }
                        scope.selectedCurrency = item.MatterId;
                        $.each(gridrows, function (index, itemval) {
                            if (itemval.id != item.MatterId) {
                                    $(itemval).removeClass("rowselected");
                                }
                            });

                            $(element).addClass("rowselected");
                        }
                    else {
                        if (item.MatterStatus == 'Closed' ) {
                            $(element).addClass("rowselected");
                            selectedrowIndexes.push(element.rowIndex);
                            if (item.MatterStatus == 'MatterStatus')
                                selectMatter.push(item.MatterId);
                            else {
                                selectMatter.push(item.MatterId);
                                MatterMulti.push({
                                    MatterID: item.MatterId, MatterName: item.MatterName, firmName: item.FirmName, firmID: item.FirmId, Division: item.Division, ClaimNumber: item.ClaimNumber, AgeofCase: item.AgeofCase, SharePct: item.SharePct, TrialDate: item.TrialDate, ClaimRep: item.ClaimRep, EffectiveDate: item.EffectiveDate, MatterStatus: item.MatterStatus, LatestInvoiceDate: item.LatestInvoiceDate, FileDate: item.FileDate, RateEffectiveDate: item.RateEffectiveDate
                                });
                            }
                        }
                    }
                    scope.selectedCurrency = item.CurrencyCd;
                }

                if (selectedrowIndexes.length > 0) {
                    localStorageService.add("MatterSearchpageRowIndex", selectedrowIndexes[0]);
                }

                localStorageService.add("selectedMatter", MatterMulti);
                if (selectMatter.length === 0) {
                    scope.selectedCurrency = "";
                    $('#ReopenMatter').css('opacity', '.5');
                }
                else {
                    if (item.MatterStatus === "Closed" ) {
                        $('#ReopenMatter').css('opacity', '1');
                    }
                    else {
                        $('#ReopenMatter').css('opacity', '.5');
                    }
                }

            }
        }
    }

    $scope.SearchDivisionDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getDivisionsAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        empId: localStorageService.get("userProfileData").EmployeeId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        $('#DivisionComboBox').data("kendoComboBox").list.width("auto");
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.takeGridData = function () {
        var matterId;
        var caseLevel;
        var matterName;
        var claimNo;
        var includeMatters = "N";
        var excludeClosedMatters = "N";
        $scope.RedirectToMatter = "N";
        var divId;
        var divOfficeId;
        var firmName;
        var firmId;
        var claimRep;
        var ManagerName;
        var SupervisorName;
        var leadAttorney;
        var matterProcessingOption;

        var profileData = localStorageService.get("userProfileData");
        isDefaultSearch = true;

        if ($("#matterid").val() === "") {
            matterId = 0;
        }
        else {
            matterId = $("#matterid").val();
            isDefaultSearch = false;
        }

        if (!$("#claimno").val()) {
            claimNo = null;
        }
        else {
            claimNo = "%" + EscapeSpecialChars($("#claimno").val().trim()) + "%";
            isDefaultSearch = false;
        }

        if (!$("#mattername").val()) {
            matterName = null;
        }
        else {
            matterName = "%" + EscapeSpecialChars($("#mattername").val().trim()) + "%";
            isDefaultSearch = false;
        }

        if (!$("#caselevel").val()) {
            caseLevel = 0;
        }
        else {
            caseLevel = EscapeSpecialChars($("#caselevel").val());
            isDefaultSearch = false;
        }

        var isMyMatChecked = $('#MyMatters').is(':checked');
        var isExcMatChecked = $('#ExcCloseMatters').is(':checked');
        var isRedirectToMatterChecked = $('#RedirectToMatterInfo').is(':checked');

        if (isMyMatChecked === true) {
            includeMatters = "Y";
            isDefaultSearch = false;
        }

        if (isSSOtrue && $scope.ParentCompanyName.trim().toUpperCase() === "AMERISURE") { includeMatters = "N"; }

        if (isExcMatChecked === true) {
            excludeClosedMatters = "Y";
            isDefaultSearch = false;
        }

        if (isRedirectToMatterChecked === true) {
            $scope.RedirectToMatter = "Y";
            isDefaultSearch = false;
        }

        if ($("#DivisionComboBox").val() === "" || $("#DivisionComboBox").val() === null) {
            divId = 0;
        }
        else {
            divId = $("#DivisionComboBox").val();
            isDefaultSearch = false;
        }

        if ($("#DivisionOfficeComboBox").val() === null || $("#DivisionOfficeComboBox").val() === "") {
            divOfficeId = 0;
        }
        else {
            divOfficeId = $("#DivisionOfficeComboBox").val();
            isDefaultSearch = false;
        }

        if ($("#LawFirmComboBox").val() === "" || $("#LawFirmComboBox").val() === null || $("#LawFirmComboBox").val() === "All") {
            firmName = null;
        }
        else {
            firmName = $('#LawFirmComboBox').data('kendoComboBox').text();
            isDefaultSearch = false;
        }

        if (firmName === null) {
            firmId = null;
        }
        else {
            firmId = $("#LawFirmComboBox").val();
            isDefaultSearch = false;
        }

        if (!$("#ClaimRepid").val()) {
            claimRep = null;
        }
        else {
            claimRep = "%" + EscapeSpecialChars($("#ClaimRepid").val()) + "%";
            isDefaultSearch = false;
        }

        if (!$("#Manager").val()) {
            ManagerName = null;
        }
        else {
            ManagerName = "%" + EscapeSpecialChars($("#Manager").val()) + "%";
            isDefaultSearch = false;
        }


        if (!$("#Supervisor").val()) {
            SupervisorName = null;
        }
        else {
            SupervisorName = "%" + EscapeSpecialChars($("#Supervisor").val()) + "%";
            isDefaultSearch = false;
        }

        if (!$("#LeadAttorneyName").val()) {
            leadAttorney = null;
        }
        else {
            leadAttorney = "%" + EscapeSpecialChars($("#LeadAttorneyName").val()) + "%";
            isDefaultSearch = false;
        }

        if (!$("#OpposingCounsel").val()) {
            opposingCounsel = null;
        }
        else {
            opposingCounsel = "%" + EscapeSpecialChars($("#OpposingCounsel").val()) + "%";
            isDefaultSearch = false;
        }

        if (!$("#CatastropheCode").val()) {
            catastropheCode = null;
        }
        else {
            catastropheCode = "%" + EscapeSpecialChars($("#CatastropheCode").val()) + "%";
            isDefaultSearch = false;
        }

        if ($scope.Option == undefined || $scope.Option == null || $scope.Option == '') {
            matterProcessingOption = null;
        }
        else {
            matterProcessingOption = "%" + EscapeSpecialChars($scope.Option) + "%";
            isDefaultSearch = false;
        }

        localStorageService.add("ClaimNo", $("#claimno").val().trim());
        localStorageService.add("Mattername", $("#mattername").val().trim());
        localStorageService.add("CaseLevel", caseLevel);
        localStorageService.add("IncludeMatters", includeMatters);
        localStorageService.add("ExcludeClosedMatters", excludeClosedMatters);
        localStorageService.add("DivId", divId);
        localStorageService.add("DivOfficeId", divOfficeId);
        localStorageService.add("MatterFirmName", firmName);
        localStorageService.add("MatterFirmId", firmId);
        localStorageService.add("ClaimRepName", claimRep);
        localStorageService.add("ManagerName", ManagerName);
        localStorageService.add("SupervisorName", SupervisorName);
        localStorageService.add("LeadAttorneyName", leadAttorney);
        localStorageService.add("CatastropheCode", catastropheCode);
        localStorageService.add("OpposingCounsel", opposingCounsel);
        localStorageService.add("matterProcessingOption", matterProcessingOption);

        return {
            envId: profileData.EnvId,
            companyTypeCd: profileData.CompanyTypeCode,
            userGroupCd: profileData.UserGroupCode,
            empId: profileData.EmployeeId,
            compId: profileData.CompanyId,
            divOfficeId: divOfficeId,
            includeMatters: includeMatters,
            excludeMatters: excludeClosedMatters,
            matterId: matterId,
            caseLevel: caseLevel,
            divisionId: divId,
            matterName: matterName,
            claimNumber: claimNo,
            firmName: firmName,
            sortColumn: gridsortColumn,
            iFirstRow: $scope.iFirstRow,
            iLastRow: $scope.iLastRow,
            claimRep: claimRep,
            Supervisor: SupervisorName,
            Manager: ManagerName,
            LeadAttorney: leadAttorney,
            sCatCode: catastropheCode,
            sOpposingCounsel: opposingCounsel,
            matterProcessingOption: matterProcessingOption,
            FromSearchLookUp: false,
            gridFilter: $scope.gridFilter

        };
    }

    $scope.loadMatterGrid = function () {
        if (!filterVisible) {
            return;
        }
        isFindClicked = true;
        $scope.showGrid = true;
        $scope.showMessage = false;
        commonLssService.SetColumnOrderFromCriteria('theGrid');
        var sort = $scope.theGrid.dataSource.sort();

        if (sort) {
            $scope.theGrid.dataSource.sort(null);
        } else {
            $scope.theGrid.dataSource.page(1);
        }
        $scope.closeFilter();

        if (isDefaultSearch)
            $("#filterSortFin").css("background-color", "transparent");
        else
            $("#filterSortFin").attr('style', 'background-color: red !important');
    };

    $scope.ClearSearch = function () {
        $("#filterSortFin").css("background-color", "transparent");
        $("#matterid").val("");
        $("#claimno").val("");
        $("#mattername").val("");
        $("#ClaimRepid").val("");
        $("#Manager").val("");
        $("#Supervisor").val("");
        $("#LeadAttorneyName").val("");
        $("#CatastropheCode").val(""); 
        $("#OpposingCounsel").val(""); 
        $scope.Option = "";
        $("#caselevel").val("");
        if (!$scope.disableMyMatters)
            $("#MyMatters").prop("checked", false);
        $("#ExcCloseMatters").prop("checked", false);
        $("#DivisionComboBox").data("kendoComboBox").value("");
        $("#RedirectToMatterInfo").prop("checked", false);
        DivisionComboBoxOnChange();
        $("#DivisionOfficeComboBox").data("kendoComboBox").text("");
        if (localStorageService.get("userProfileData").CompanyTypeCode !== "L") {
            $('#LawFirmComboBox').data("kendoComboBox").select(-1);
        }
    };


    $scope.ReturnSearchCriteria = function () {
        if ($scope.Return === "Return") {
            $scope.SetSearchCriteria();
            $scope.loadMatterGrid();
            localStorageService.remove("MReturn");
        }
        else {
            localStorageService.remove("MReturn");
            localStorageService.remove("ClaimNo");
            localStorageService.remove("Mattername");
            localStorageService.remove("CaseLevel");
            localStorageService.remove("IncludeMatters");
            localStorageService.remove("ExcludeClosedMatters");
            localStorageService.remove("DivId");
            localStorageService.remove("DivOfficeId");
            localStorageService.remove("MatterFirmName");
            localStorageService.remove("MatterFirmId");
            localStorageService.remove("MSearchCount");
            localStorageService.remove("SpecialitiesSelectedItem");
        }

        //LSS-7234 - Added ssoClaimNo in localstorage key ClaimNo, so that it is available when user returns from MIP.
        if (isSSOtrue && $scope.ssoClaimNo != "") {
            localStorageService.add("ClaimNo", $scope.ssoClaimNo);
        }
    }



    $scope.SetSearchCriteria = function () {
        var claimNo = localStorageService.get("ClaimNo");
        var matterName = localStorageService.get("Mattername");
        var caseLevel = localStorageService.get("CaseLevel");
        var includeMatters = localStorageService.get("IncludeMatters");
        var excludeClosedMatters = localStorageService.get("ExcludeClosedMatters");
        var divId = localStorageService.get("DivId");
        var divOfficeId = localStorageService.get("DivOfficeId");
        var firmName = localStorageService.get("MatterFirmName");
        var firmId = localStorageService.get("MatterFirmId");

        //panelMSBar.select(panelMSBar.element.children("li")[0]);
        //var item = panelMSBar.select();

        //if (item.hasClass("k-state-active")) {
        //    panelMSBar.collapse(item);
        //}

        $("#claimno").val(claimNo);
        $("#mattername").val(matterName);
        if (caseLevel != 0) $("#caselevel").val(caseLevel);
        if (includeMatters == "Y") $("#MyMatters").prop("checked", true);
        if (excludeClosedMatters == "Y") $("#ExcCloseMatters").prop("checked", true);
        if (divId != 0) {
            $("#DivisionComboBox").data("kendoComboBox").value(divId);
            $('#DivisionComboBox').data("kendoComboBox").refresh();
            DivisionComboBoxOnChange();
        }

        if (divOfficeId != 0) {
            $("#DivisionOfficeComboBox").data("kendoComboBox").select(divOfficeId);
            $('#DivisionOfficeComboBox').data("kendoComboBox").refresh();
        }
        if ((localStorageService.get("userProfileData").CompanyTypeCode !== "L") && (firmId != null)) {
            $("#LawFirmComboBox").data("kendoComboBox").value(firmId);
        }

    }
    $scope.toDo = function () {
        window.location = returnFullUrl("Tools/Todo/");
    };

    angular.element(document).ready(function () {
        if (isSSOtrue) {
            $("#RedirectToMatterInfo").prop("checked", true);
        }
        $scope.SearchLawFirmDataSource = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getVendorsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            compId: localStorageService.get("userProfileData").CompanyId,
                            compType: localStorageService.get("userProfileData").CompanyTypeCode
                        },
                        dataType: "json",
                        success: function (result) {
                            if ($scope.disableLawfirmComboBox) {
                                $('#LawFirmComboBox').data("kendoComboBox").select(0);
                            }
                            else {
                                result.unshift({
                                    "VendorId": "0", "VendorName": "All"
                                });
                            }
                            options.success(result);
                            $scope.ReturnSearchCriteria();
                            $('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        };
        $scope.LawFirmComboBoxDataBound = function () {
            if ($scope.disableLawfirmComboBox) {

                $('#LawFirmComboBox').data("kendoComboBox").select(function (dataItem) {
                    return dataItem.VendorId == localStorageService.get("userProfileData").CompanyId;
                });
            }
        }
    });

    $scope.toggleFilterSort = function () {
        $("#wrapper").toggleClass("toggled");
        filterVisible = !filterVisible;
    };

    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        filterVisible = false;
        var grid = $("#theGrid").data("kendoGrid");
        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
    }
}]);


function DivisionComboBoxOnChange() {
    var profileData = localStorageService.get("userProfileData");
    var divOffId = $('#DivisionComboBox').data("kendoComboBox").value();
    var dataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: getDivisionOfficesAPI,
                data: {
                    envId: profileData.EnvId,
                    empId: profileData.EmployeeId,
                    divId: divOffId
                }
            }
        }
    });


    $('#DivisionOfficeComboBox').data("kendoComboBox").setDataSource(dataSource);
    // $('#DivisionOfficeComboBox').data("kendoComboBox").refresh();
    $('#DivisionOfficeComboBox').data("kendoComboBox").input.attr("placeholder", "Must Select Division First");
    //$('#DivisionOfficeComboBox').data("kendoComboBox").open();
    $('#DivisionOfficeComboBox').data("kendoComboBox").value('');


}