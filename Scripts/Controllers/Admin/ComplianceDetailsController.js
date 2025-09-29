lssMvcApp.controllerProvider.register("ComplianceDetailsCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', '$timeout', '$route', '$templateCache', 'lssAPIFactory', function ($scope, $controller, $http, $compile, commonLssService, $timeout, $route, $templateCache, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Compliance Details");
    $scope.Labels = commonLssService.getCurrentLabels();
    profileData = localStorageService.get("userProfileData");
    localStorageService.add("SelectedCompCode", null);
    localStorageService.add("CompCodeAction", null);
    localStorageService.add("SelectedCompCodeData", null);

    $scope.searchCCSelectedValues = {};
    $scope.searchCCSelectedValues.ComplianceCodes = [];

    $.ajax({
        url: GetFilterSortMinMaxDateAPI,
        cache: false,
        success: function (result) {
            $scope.Labels.fromDateLabel = result.defaultDateFrom;
            $scope.Labels.toDateLabel = result.defaultDateTo;
        },
        error: function (result) {
        }
    });

    var DataItemFields = [
    {
        field: "ComplianceCode",
        title: "Compliance Code"
    }, {
        field: "Division",
        title: "Division"
    }, {
        field: "DivisionOffice",
        title: "Division Office"
    }, {
        field: "LawFirm",
        title: "Law Firm"
    }, {
        field: "LawFirmOffice",
        title: "Law Firm Office"
    }, {
        field: "MatterID",
        title: "Matter ID"
    }, {
        field: "MatterName",
        title: "Matter Name"
    }]


    $("#listDataitem").kendoComboBox({
        dataSource: DataItemFields,
        dataTextField: "title",
        dataValueField: "field",
        change: function () {
            fnRadioBtn(String($("#listDataitem").data("kendoComboBox").value()));
        }
    });

    function fnRadioBtn(selectValue) {
        $("#txtDataitem").attr("disabled", false);
        $("#txtDataitem")[0].value = "";

        $("#rdBegin").prop("checked", false);
        $("#rdContain").prop("checked", false);
        $("#rdExact").prop("checked", false);
        switch (selectValue) {
            case "MatterID":
                {
                    $("#rdExact").prop("checked", true);
                    $scope.filterType = "e";
                    break;
                }
            case "MatterName":
                {
                    $("#rdBegin").prop("checked", true);
                    $scope.filterType = "b";
                    break;
                }
            case "ComplianceCode":
                {
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;
                }
            case "Division":
                {
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;
                }
            case "DivisionOffice":
                {
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;
                }
            case "LawFirm":
                {
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;
                }
            case "LawFirmOffice":
                {
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;
                }
        }
    }

    $("#txtDataitem").keypress(function (e) {
        var dataItem = $("#listDataitem")[0].value;
        if (dataItem === "MatterID") {
            if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
                $("#errmsg").html("Digits Only").show().fadeOut("slow");
                return false;
            }
        }
    });


    function bindComplianceCodeMultiSelectControl() {

        $("#listComplianceCodes").kendoMultiSelect({
            dataTextField: "ComplianceDesc",
            dataValueField: "ComplianceCd",
            dataSource: $scope.dsFirmOfficeStates,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.ComplianceDesc#",
            headerTemplate: "<div><input type='checkbox' id='ComplianceDescHeader'><label> Select All</label></div>",
            autoClose: false,
            value: $scope.searchCCSelectedValues.ComplianceCodes,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
            }
        });

        $('#ComplianceDescHeader').click(function () {
            if ($(this).is(':checked')) {
                $('#listComplianceCodes_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#listComplianceCodes_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#ComplianceCodesDiv').keydown(function (e) {
            $("#ComplianceDescHeader").attr("checked", false);
        });
    }

    var checkInputs = function (elements) {
        elements.each(function () {
            var element = $(this);
            var input = element.children("input");

            input.prop("checked", element.hasClass("k-state-selected"));
        });
    };

    $scope.CCFromOptions = {
        change: function () {
            $scope.fromDateChange('CC');
        }
    };

    $scope.CCToOptions = {
        change: function () {
            $scope.toDateChange('CC');
        }
    };

    $scope.fromDateChange = function (id) {
        var from = $('#' + id + 'From').data('kendoDatePicker');
        var to = $('#' + id + 'To').data('kendoDatePicker');
        var fromDate = from.value();
        var toDate = to.value();

        if (fromDate) {
            fromDate = new Date(fromDate);
            fromDate.setDate(fromDate.getDate());
            to.min(fromDate);
        } else if (toDate) {
            from.max(new Date(toDate));
        } else {
            toDate = new Date();
            from.max(toDate);
            to.min(toDate);
        }
    };

    $scope.toDateChange = function (id) {
        var from = $('#' + id + 'From').data('kendoDatePicker');
        var to = $('#' + id + 'To').data('kendoDatePicker');
        var fromDate = from.value();
        var toDate = to.value();

        if (toDate) {
            toDate = new Date(toDate);
            toDate.setDate(toDate.getDate());
            from.max(toDate);
        } else if (fromDate) {
            to.min(new Date(fromDate));
        } else {
            toDate = new Date();
            from.max(toDate);
            to.min(toDate);
        }
    };

    $scope.FilterSearchActualValues = function () {
        $.ajax({
            url: getCCSupportDataAPI,
            data: {
                iEnvId: profileData.EnvId,
                sCompanyTypeCd: profileData.CompanyTypeCode,
                iCompanyID: profileData.CompanyId
            },
            dataType: "json",
            async: false,
            success: function (result) {

                $scope.dsFirmOfficeStates = result;
                bindComplianceCodeMultiSelectControl();
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    $scope.FilterSearchActualValues();

    $scope.onCCSortClose = function () {
        if (JSON.parse(localStorageService.get("invoiceLISortList")) != "") {
            $scope.SortList = JSON.parse(localStorageService.get("CompCodeSortList"));
        }

        if (localStorageService.get("CompCodeSortListForTextArea") != null)
            $("#txtSortitem")[0].value = localStorageService.get("CompCodeSortListForTextArea");
        $scope.searchCCSelectedValues.sortOrder = $scope.SortList; // localStorageService.get("CompCodeSortXml");
        RefreshCCGrid();
    }

    $scope.CCFiltersSave = function () {
        var lstComplianceCodes = "";
        var filterTypeVal = "";
        var dataItemVal = "";
        var CcFromDate = "";
        var CcToDate = "";
        var entryFltsDataItem = "";

        if ($('#CCFrom')[0].value != '') {
            CcFromDate = kendo.toString($('#CCFrom')[0].value, "MM/dd/yyyy");
        }
        if ($('#CCTo')[0].value != '') {
            CcToDate = kendo.toString($('#CCTo')[0].value, "MM/dd/yyyy");
        }

        entryFltsDataItem = $("#listDataitem").val();

        if (typeof $scope.filterType === "undefined")
            filterTypeVal = "";
        else {
            filterTypeVal = $scope.filterType;
            dataItemVal = $("#txtDataitem").val();
        }
        if (typeof $scope.searchCCSelectedValues !== 'undefined') {
            if (typeof $scope.searchCCSelectedValues.ComplianceCodes.length > 0) {
                lstComplianceCodes = String($scope.searchCCSelectedValues.ComplianceCodes).replace("[", "").replace("]", "");
            }
        }

        $.ajax({
            url: InsertLineItemFilterSortValuesAPI,
            data: {
                compCodes: lstComplianceCodes,
                dateFrom: CcFromDate,
                dateTo: CcToDate,
                dataItemField: entryFltsDataItem,
                dataItemType: filterTypeVal,
                dataItemValue: dataItemVal,
                sorting: $scope.searchCCSelectedValues.sortOrder,
                phaseCd: "CPL"
            },
            async: true,
        });
    };

    $scope.FilterSearchSelectedValues = function () {
        $.ajax({
            url: GetCCFilterSortValuesAPI,
            data: {
                envId: profileData.EnvId,
                employeeId: profileData.EmployeeId,
                phaseCd: "CPL"
            },
            cache: false,
            async: false,
            success: function (result) {
                $scope.searchCCSelectedValues = {};
                $scope.searchCCSelectedValues.ComplianceCodes = [];
                $scope.searchCCSelectedValues.sortOrder = "";

                $scope.searchCCSelectedValues.ComplianceCodes = parseJSONVal(result.ComplianceCodes);
                $('#CCFrom')[0].value = kendo.toString(result.FilterCCDate.StartDate, "MM/dd/yyyy");
                $('#CCTo')[0].value = kendo.toString(result.FilterCCDate.ToDate, "MM/dd/yyyy");

                dataValues = result.DataFieldValues;
                var ddvalue = dataValues.dataField;
                var comboSelect = $('#listDataitem').data("kendoComboBox");
                comboSelect.value(ddvalue);
                $scope.filterType = dataValues.Comparison;
                $("#txtDataitem")[0].value = dataValues.dataValue;
                var data = result.Sortings;
                var sequence = 0;
                var jsonString = '';
                var textAreaString = '';
                var xmlString = '<sort-order>';
                for (var i = 0; i < data.length; i++) {
                    if (data[i].Sequence > 0) {
                        sequence++;
                        if (jsonString == '')
                            jsonString = $scope.GetGridColumnName(data[i].CompCodeKey) + '~' + data[i].SortOrder;
                        else
                            jsonString += ',' + $scope.GetGridColumnName(data[i].CompCodeKey) + '~' + data[i].SortOrder;

                        textAreaString += data[i].CompCodeText + ": " + data[i].SortOrder + ",";
                        xmlString += '<field seq="' + sequence + '" order="' + data[i].SortOrder + '" id="' + data[i].CompCodeKey + '">' + data[i].InvoiceText + '</field>';
                    }
                }
                xmlString = xmlString + '</sort-order>';
                localStorageService.add("CompCodeSortList", JSON.stringify(jsonString));
                localStorageService.add("CompCodeSortListForTextArea", textAreaString);
                $scope.SortList = JSON.parse(localStorageService.get("CompCodeSortList"));
                $scope.searchCCSelectedValues.sortOrder = $scope.SortList;
                $scope.onCCSortClose();
            }
        });
    }

    $scope.GetGridColumnName = function (field) {
        switch (field) {
            case "ComplianceCode":
                return 'COMPLIANCE_CD';
            case "Division":
                return 'DIVISION';
            case "DivisionOffice":
                return 'DIVISION_OFFICE';
            case "LawFirm":
                return 'LAW_FIRM';
            case "LawFirmOffice":
                return 'LAW_FIRM_OFFICE';
            case "MatterID":
                return 'MATTER_ID';
            case "MatterName":
                return 'MATTER_NAME';
            default:
                return field;
        }
    };
    $scope.FilterSearchSelectedValues();
    function parseJSONVal(objList) {
        if (objList !== null) {
            var jsonStr = objList;
            return jsonStr;
        }
        else {
            return [];
        }
    }
    $scope.loadComplianceDetailssGrid = function () {
        RefreshCCGrid();
        $scope.closeFilter();
    }

    function RefreshCCGrid() {
        if ($scope.ComplianceDetailsGridOptions !== undefined && (typeof $scope.VWPanelCloseClicked === 'undefined' || $scope.VWPanelCloseClicked != true)) {
            $scope.VWPanelCloseClicked = false;
            $scope.currentPage = $scope.ComplianceDetailsGridOptions.dataSource.page();
            $scope.ComplianceDetailsGridOptions.dataSource.read();
            $scope.ComplianceDetailsGridOptions.dataSource.page($scope.currentPage);
            $scope.ComplianceDetailsGridOptions.dataSource.page(1);
        }
        else {
            $scope.VWPanelCloseClicked = false;
        }
    }


    $scope.clearFilter = function () {
        $('#CCFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#CCFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#CCTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#CCTo').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $("#rdBegin").prop("checked", false);
        $("#rdContain").prop("checked", true);
        $("#rdExact").prop("checked", false);
        $('#CCFrom').data('kendoDatePicker').value("");
        $('#CCTo').data('kendoDatePicker').value("");
        $("#txtDataitem")[0].value = "";
        $("#listDataitem").data("kendoComboBox").value("");
        $("#txtDataitem").attr("disabled", true);
        $("#txtSortitem")[0].value = "Division: ASC,";
        $('#listComplianceCodes').data("kendoMultiSelect").value([]);
        $scope.searchCCSelectedValues.ComplianceCodes = [];
        $('#ComplianceDescHeader').prop("checked", false);
        $('#listComplianceCodes_listbox').find("li").each(function () {
            if ($(this).find("input").is(":checked") == true)
                $(this).find("input").removeAttr('checked');
        });
    }

    $scope.sortCriteria = function () {
        var _url = returnAppUrl(true) + "/Views/Admin/CompCodeDetails/CompCodeSort.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogCCSort"), $scope.dialogCCSort, "Compliance Code Sort", _url, $(window).width() - 850 + "px", $(window).height() - 450 + "px", null, $scope.onCCSortClose);
    }

    $scope.clearSortFilter = function () {
        localStorageService.add("CompCodeSortList", "");
        localStorageService.add("CompCodeSortListForTextArea", "Division: ASC");
        $scope.searchCCSelectedValues.sortOrder = "";
        $scope.SortList = "";
        $scope.SortList = "";
        $("#txtSortitem")[0].value = "";
        $scope.onCCSortClose();
        $scope.ComplianceDetailsGridOptions.dataSource.read();

    }

    $scope.ComplianceDetailsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Compliance Details Grid Export', 'ComplianceDetailsGrid'));
    $scope.ComplianceDetailsGridOptions.pageable.pageSize = 25;
    $scope.LoadCompCodeDetailsGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: getAllComplianceCodeDetailsAPI,
                    data: JSON.stringify($scope.GetSearchData()),
                    dataType: "json",
                    type: 'POST',
                    contentType: "application/json",
                    cache: false,
                    success: function (result) {
                        options.success(result);
                        $scope.closeFilter();
                        $scope.DisableCompCodeButtons();
                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            }
        },
        pageSize: $scope.ComplianceDetailsGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "",
                fields: {
                    COMPLIANCE_CD: { editable: false, nullable: false },
                    DIVISION: { editable: false, nullable: true, },
                    DIVISION_OFFICE: { editable: false, nullable: true },
                    LAW_FIRM: { editable: false, nullable: true },
                    LAW_FIRM_OFFICE: { editable: false, nullable: true },
                    MATTER_ID: { editable: false, nullable: true, type: "number" },
                    LOBCode: { editable: false, nullable: true },
                    EFFECTIVE_DT: { editable: false, nullable: true, type: "date" },
                    EXPIRATION_DT: { editable: false, nullable: true, type: "date" },
                    PRE_CODED_ONLY_IND: { editable: false, nullable: true },
                    EXECUTE_PRE_CODED_IND: { editable: false, nullable: true },
                    CORRECT_PRE_CODED_IND: { editable: false, nullable: true },
                    SUBMIT_PRE_CODED_IND: { editable: false, nullable: true },
                    CODE_PRE_CODED_IND: { editable: false, nullable: true },
                    EXCLUDED_IND: { editable: false, nullable: true },
                    REDUCTION_TYPE_DESC: { editable: false, nullable: true },
                    USE_MAX_RATE_IND: { editable: false, nullable: true },
                    MAXIMUM_RATE: { editable: false, nullable: true },
                    USE_MAX_UNITS_IND: { editable: false, nullable: true },
                    MAXIMUM_UNITS: { editable: false, nullable: true },
                    TIMEKEEPER_CATEGORY_CD: { editable: false, nullable: true },
                    GUIDELINE_URL: { editable: false, nullable: true },
                    panel_only_ind: { editable: false, nullable: true }
                }
            }
        }
    });

    $scope.ComplianceDetailsGridOptions.toolbar = [{ template: kendo.template($("#addCompCode").html()) }];
    $scope.ComplianceDetailsGridOptions.columns = [{ field: "COMPLIANCE_CD", attributes: { "class": "textalignright" } ,title: $scope.Labels.CmplCodes, template: '<span title="Compliance Code - #: COMPLIANCE_CD # - #: COMPLIANCE_DESC #">#: COMPLIANCE_CD #</span>' },
       { field: "DIVISION", title: $scope.Labels.Division,attributes: { "class": "textalignright" } , headerAttributes: { style: "white-space: normal" } },
       { field: "DIVISION_OFFICE", title: $scope.Labels.DivisionOff, headerAttributes: { style: "white-space: normal" } },
       { field: "LAW_FIRM", title: $scope.Labels.Lawfirm, headerAttributes: { style: "white-space: normal" } },
       { field: "LAW_FIRM_OFFICE", title: $scope.Labels.LawfirmOff, headerAttributes: { style: "white-space: normal" } },
       { field: "MATTER_ID", title: $scope.Labels.MatterId, headerAttributes: { style: "white-space: normal" }, attributes: { "class": "textalignright" } },
       { field: "LOBCode", title: "LOB", headerAttributes: { style: "white-space: normal" } },
       { field: "EFFECTIVE_DT", title: $scope.Labels.EffDate, template: "#=(EFFECTIVE_DT== null) ? ' ' : kendo.toString(kendo.parseDate(EFFECTIVE_DT, 'yyyy-MM-dd'), 'MM/dd/yyyy') #", headerAttributes: { style: "white-space: normal" } },
       { field: "PRE_CODED_ONLY_IND", title: $scope.Labels.ABROnly, headerAttributes: { style: "white-space: normal" } },
       { field: "EXECUTE_PRE_CODED_IND", title: $scope.Labels.ExecuteinABR, headerAttributes: { style: "white-space: normal" } },
       { field: "CORRECT_PRE_CODED_IND", title: $scope.Labels.CorrectinABR, headerAttributes: { style: "white-space: normal" } },
       { field: "SUBMIT_PRE_CODED_IND", title: $scope.Labels.SubmitASIs, headerAttributes: { style: "white-space: normal" } },
       { field: "CODE_PRE_CODED_IND", title: $scope.Labels.ManualCoding, headerAttributes: { style: "white-space: normal" } },
       { field: "EXCLUDED_IND", title: $scope.Labels.Exclude, headerAttributes: { style: "white-space: normal" } },
       { field: "REDUCTION_TYPE_DESC", title: $scope.Labels.ReductionType, headerAttributes: { style: "white-space: normal" } },
       { field: "USE_MAX_RATE_IND", title: $scope.Labels.UseMaxRate, headerAttributes: { style: "white-space: normal" } },
       { field: "MAXIMUM_RATE", title: $scope.Labels.MaxRate, headerAttributes: { style: "white-space: normal" } },
       { field: "USE_MAX_UNITS_IND", title: $scope.Labels.UseMaxUnits, headerAttributes: { style: "white-space: normal" } },
       { field: "MAXIMUM_UNITS", title: $scope.Labels.MaxUnits, headerAttributes: { style: "white-space: normal" } },
       { field: "TIMEKEEPER_CATEGORY_CD", title: $scope.Labels.TKCat, headerAttributes: { style: "white-space: normal" } },
       { field: "GUIDELINE_URL", title: $scope.Labels.GuidelineURL, headerAttributes: { style: "white-space: normal" } },
       { field: "panel_only_ind", title: $scope.Labels.PanelOnly, headerAttributes: { style: "white-space: normal" } }
    ];
    $scope.ComplianceDetailsGridOptions.dataSource = $scope.LoadCompCodeDetailsGrid;
    $scope.ComplianceDetailsGridOptions.autoBind = true;
    $scope.ComplianceDetailsGridOptions.selectable = true;

    $scope.ComplianceDetailsGridOptions.dataBound = function (e) {
        var grid = $("#ComplianceDetailsGrid").data("kendoGrid");
        for (var i = 0; i < grid.columns.length; i++) {
            grid.autoFitColumn(i);
            if (i == 0 || i == 3 || i == 12)
                resizeColumn("130px", i)
        }
        commonLssService.CheckGrid('LSS Compliance Details Grid Export', 'ComplianceDetailsGrid');
    }
    function resizeColumn(width, i) {
        $("#ComplianceDetailsGrid .k-grid-header-wrap") //header
            .find("colgroup col")
            .eq(i)
            .css({ width: width });
        $("#ComplianceDetailsGrid .k-grid-content") //content
            .find("colgroup col")
            .eq(i)
            .css({ width: width });
    }

    $scope.ComplianceDetailsGridOptions.change = function (e) {
        $scope.SelectedCompCodeData = this.dataItem(this.select());
        $scope.SelectedCompCode = $scope.SelectedCompCodeData.COMPLIANCE_CD;
        $scope.EnableCompCodeButtons();
    }

    $scope.EnableCompCodeButtons = function () {
        $('#btnEditCompCode').removeClass('linkDisabled');
        $('#btnAddCompCodeGuideline').removeClass('linkDisabled');
        $('#btnEditCompCodeGuideline').removeClass('linkDisabled');

    }

    $scope.DisableCompCodeButtons = function () {
        $('#btnEditCompCode').addClass('linkDisabled');
        $('#btnAddCompCodeGuideline').addClass('linkDisabled');
        $('#btnEditCompCodeGuideline').addClass('linkDisabled');

    }

    $scope.ShowCompCodeGuideline1 = function (Mode, e) {
        var _url = returnAppUrl(true) + "?popup=/Admin/CompCodeDetails/CompCodeGuidelines/" + $scope.SelectedCompCode + "," + Mode;
        showInModalWindow($("#dlgCCGuidelines"), "", _url, $(window).width() - 650 + "px", $(window).height() - 150 + "px", null, null);
    }

    $scope.routes = {
        'ComplianceCode': 'Views/Admin/CompCodeDetails/CompcodeDetail.html',
        'ComplianceCodeGuidelines': 'Views/Admin/CompCodeDetails/CompCodeGuidelines.html'
    }

    $scope.ShowCompCodeScreens = function (Mode, Name) {
        var KeyName = Name.replace(/\s/g, "");
        if ((typeof ($scope.SelectedCompCodeData) == 'undefined') || ($scope.SelectedCompCodeData.COMPLIANCE_ID > 0 && Mode == 'U' && KeyName == "ComplianceCodeGuidelines") || ($scope.SelectedCompCodeData.COMPLIANCE_CD != '' && Mode == 'U' && KeyName == "ComplianceCode") || Mode == 'I') {
            localStorageService.add("SelectedCompCode", $scope.SelectedCompCode);
            localStorageService.add("SelectedCompCodeData", $scope.SelectedCompCodeData);
            localStorageService.add("CompCodeAction", Mode);
            $scope.ScrMode = Mode;
            $scope.Name = $scope.Labels[KeyName] || KeyName;
            $scope.currentScreen = Name.replace(/\s/g, "");
            checkSliderURLUpdate($scope.currentScreen);
            commonLssService.PanelId = $scope.currentScreen;

            $timeout(function () {
                $scope.navigateToContentTemplate();
            }, 200);
            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
        }
        else {
            bootbox.alert({ message: $scope.Labels.BlankGuidelineMessage, title: $scope.Labels.LabelAlert });
        }
    }

    function QueryValues() {
        var objCCGiudeLines =
            {
                CompCodeId: 0,
                DivisonId: 0,
                LawFirmId: 0,
                Mode: $scope.ScrMode
            }
        commonLssService.setLetterFormatState({ obj: objCCGiudeLines });
    }


    $scope.navigateToContentTemplate = function () {
        if (commonLssService.PanelId != undefined && commonLssService.PanelId != "" && $scope.updateTime != undefined)
            return $scope.routes[commonLssService.PanelId] + '?updated=' + $scope.updateTime;
    }

    function checkSliderURLUpdate(id) {
        //if (!$scope.updateTime)
        $scope.updateTime = Date.now();
    }

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $scope.VWPanelCloseClicked = true;
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        RefreshCCGrid();
    });

    $scope.GetSearchData = function () {
        var lstComplianceCodes = "";
        var filterTypeVal = "";
        var dataItemVal = "";
        var CcFromDate = "";
        var CcToDate = "";
        var entryFltsDataItem = "";

        if ($('#CCFrom')[0].value != '') {
            CcFromDate = kendo.toString($('#CCFrom')[0].value, "MM/dd/yyyy");
        }
        if ($('#CCTo')[0].value != '') {
            CcToDate = kendo.toString($('#CCTo')[0].value, "MM/dd/yyyy");
        }

        entryFltsDataItem = $("#listDataitem").val();

        if (typeof $scope.filterType === "undefined")
            filterTypeVal = "";
        else {
            filterTypeVal = $scope.filterType;
            dataItemVal = $("#txtDataitem").val();
        }

        $scope.searchCCSelectedValues.ComplianceCodes = $("#listComplianceCodes").data("kendoMultiSelect").value();
        if (typeof $scope.searchCCSelectedValues !== 'undefined') {
            if ($scope.searchCCSelectedValues.ComplianceCodes.length > 0) {
                lstComplianceCodes = String($scope.searchCCSelectedValues.ComplianceCodes).replace("[", "").replace("]", "");
            }
        }
        return {
            compCodes: lstComplianceCodes,
            dateFrom: CcFromDate,
            dateTo: CcToDate,
            dataItemField: entryFltsDataItem,
            dataItemType: filterTypeVal,
            dataItemValue: dataItemVal,
            sorting: $scope.searchCCSelectedValues.sortOrder,
            phaseCd: "CPL"
        };
    };
    $scope.adjustGridWidth = function () {
        var grid = $("#ComplianceDetailsGrid").data("kendoGrid");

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