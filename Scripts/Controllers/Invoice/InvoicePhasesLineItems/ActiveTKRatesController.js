lssMvcApp.controllerProvider.register("ActiveTKRateCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Active Timekeeper Rates");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.gridActiveTKRateOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSSSetTimekeeerRatesGridExport', 'gridActiveTKRate'));
    $scope.gridActiveTKRateOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: timekeeperRatesListAPI,
                dataType: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
            },
            parameterMap: function (data, type) {
                $scope.gridData = $scope.takeGridData();
                $scope.gridData.gridFilter = $scope.GetGridFilterData($scope.gridActiveTKRateOptions.dataSource.filter());
                if (type === "read") {
                    $scope.gridData.iFirstRow = (data.page - 1) * data.pageSize + 1;
                    $scope.gridData.iLastRow = (data.page - 1) * data.pageSize + data.pageSize;
                    return JSON.stringify($scope.gridData);
                }
            }
        },
        pageSize: $scope.gridActiveTKRateOptions.pageable.pageSize,
        serverPaging: true,
        serverFiltering: true,
        schema: {
            data: "TimekeeperInfoList",
            model: {
                id: "TKRateId",
                fields: {
                    RowNumber: { type: "number", editable: false },
                    TKRateId: { editable: false, nullable: true },
                    TKName: { type: "string", editable: false },
                    TKCategoryCode: { type: "string", editable: false },
                    CompanyID: { type: "string", editable: false },
                    CompanyName: { type: "string", editable: false },
                    OfficeID: { type: "string", editable: false },
                    OfficeName: { type: "string", editable: false },
                    FirstName: { type: "string", editable: false },
                    MiddleInitial: { type: "string", editable: false },
                    LastName: { type: "string", editable: false },
                    EmployeeID: { type: "string", editable: false },
                    EmployeeCD: { type: "string", editable: false },
                    DivisionId: { type: "string", editable: false },
                    Division: { type: "string", editable: false },
                    DivisionOfficeId: { type: "string", editable: false },
                    DivisionOfficeName: { type: "string", editable: false },
                    HourlyRate: { type: "string", editable: true },
                    ApprovalInd: { type: "string", editable: true },
                    ApprovalDate: { type: "string", editable: false },
                    LOBCode: { type: "string", editable: false },
                    LOBDescription: { type: "string", editable: false },
                    FOLOB: { type: "string", editable: false },
                    MatterId: { type: "string", editable: false },
                    EffectiveDate: { type: "date", editable: true },
                    ExpirationDate: { type: "date", editable: true },
                    CurrencyCode: { type: "string", editable: false },
                    CultureName: { type: "string", editable: false },
                    DeclineNotes: { type: "string", editable: true }
                }
            },
            total: "TotalRows"
        }
    });
    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var field = $scope.GetGridFieldName(fValue['field']);
                    var value = fValue['value'];
                    if (field == "effective_dt" || field == "expiration_dt") {
                        value = kendo.toString(kendo.parseDate(value, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                    }

                    gridFilter.push({ field: field, operators: fValue['operator'], value: value });
                });
            }
        }
        return gridFilter;
    };

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'CompanyName':
                return 'company_name';
            case 'OfficeName':
                return 'office_name';
            case 'Division':
                return 'division';
            case 'DivisionOfficeName':
                return 'division_office';
            case 'LOBCode':
                return 'line_of_business_cd';
            case 'MatterId':
                return 'matter_id';
            case 'TKName':
                return 'timekeeper_name';
            case 'EmployeeCD':
                return 'employee_cd';
            case 'HourlyRate':
                return 'hourly_rate';
            case 'EffectiveDate':
                return 'effective_dt';
            case 'ExpirationDate':
                return 'expiration_dt';
            case 'ApprovalInd':
                return 'approval_ind';
            case 'TKCategoryCode':
                return 'timekeeper_category_cd';
        }
    }
    $scope.gridActiveTKRateOptions.autoBind = true;
    //$scope.gridActiveTKRateOptions.selectable = true;
    $scope.gridActiveTKRateOptions.editable = false;
    $scope.gridActiveTKRateOptions.columns = [{
        field: "RowNumber",
        title: $scope.Labels.TKR_Number,
        width: "2%",
        filterable: false,
    }, {
        field: "CompanyName",
        title: $scope.Labels.TKR_LawFirm,
        width: "12%"
    }, {
        field: "OfficeName",
        title: $scope.Labels.TKR_OfficeName,
        width: "12%"
    }, {
        field: "Division",
        title: $scope.Labels.TKR_Division,
        width: "10%"
    }, {
        field: "DivisionOfficeName",
        title: $scope.Labels.TKR_DivisionOffice,
        width: "10%"
    }, {
        field: "LOBCode",
        title: $scope.Labels.TKR_LOBCode,
        width: "5%"
    }, {
        field: "MatterId",
        title: $scope.Labels.TKR_MatterId,
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
        width: "5%"
    }, {
        field: "TKName",
        title: $scope.Labels.TKR_TimekeeperName, width: "12%"
    }, {
        field: "EmployeeCD",
        title: $scope.Labels.TKR_TKInitial,
        width: "5%"
    }, {
        field: "HourlyRate",
        title: $scope.Labels.TKR_HourlyRate,
        decimals: 0,
        format: "{0:n2}",
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
        width: "4%"
    }, {
        field: "EffectiveDate",
        title: $scope.Labels.TKR_EffectiveDate,
        template: '<label class="expEffClass">#:kendo.toString(EffectiveDate, "MM/dd/yyyy" )#</label>',
        width: "5%",
        format: "yyyy-MM-dd",
    },
       {
           field: "ExpirationDate",
           title: $scope.Labels.TKR_ExpirationDate,
           template: '<label class="expEffClass">#:kendo.toString(ExpirationDate, "MM/dd/yyyy" )#</label>',
           format: "yyyy-MM-dd",
           width: "5%"
       }, {
           field: "ApprovalInd",
           title: $scope.Labels.TKR_ApprInd,
           width: "3%"
       }, {
           field: "TKCategoryCode",
           title: $scope.Labels.TKR_TKCatCd,
           width: "4%"
       }];

    $scope.gridActiveTKRateOptions.excelExport = function (e) {
        var sheet = e.workbook.sheets[0];
        for (var i = 0; i < sheet.columns.length; i++) {
            sheet.columns[i].autoWidth = true;
        }
    }
    $scope.takeGridData = function () {
        var lawFirm = 'null';
        var office = 'null';
        var approval = 'null';
        var TKCategoryCode = 'null';
        var division = 'null';
        var LOBCode = 'null';
        var params = JSON.parse(sessionStorage.getItem("invoiceFirmIds"));
        var firmIDs = params.firmIDs;
        return {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            sLawFirm: firmIDs,
            sOffice: EscapeSpecialChars(office),
            sFirstName: '',
            sLastName: '',
            sEmployeeNumber: '',
            sApprovalInd: approval,
            sMatterId: 0,
            sUserId: 0,
            sDivId: parseInt(division),
            sTKCategoryCd: EscapeSpecialChars(TKCategoryCode),
            sLobCd: LOBCode,
            iFirstRow: 0,
            iLastRow: 100,
            sSortOrder: $scope.GetSortOrder(),
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            ExcExpiredRt: 'N'
        };
    };
    $scope.GetSortOrder = function () {

        var sort = $('#gridActiveTKRate').data("kendoGrid").dataSource.sort();
        var orderBy = "";
        var direction = "";
        if (typeof sort !== 'undefined' && sort.length > 0) {
            orderBy = sort[0].field;
            var direction = sort[0].dir.toUpperCase();
        }

        switch (orderBy) {
            case "CompanyName":
                return "lawfirm_name " + direction;
                break;
            case "OfficeName":
                return "firmoffice_name " + direction;
                break;
            case "Division":
                return "company_name " + direction;
                break;
            case "DivisionOfficeName":
                return "office_name " + direction;
                break;
            case "LOBCode":
                return "lobCd " + direction;
                break;
            case "MatterId":
                return "matter_id " + direction;
                break;
            case "TKName":
                return "tk_name " + direction;
                break;
            case "EmployeeCD":
                return "tk_initials " + direction;
                break;
            case "HourlyRate":
                return "hourly_rate " + direction;
                break;
            case "EffectiveDate":
                return "eff_date " + direction;
                break;
            case "TKCategoryCode":
                return "tkCat_Cd " + direction;
                break;
            default:
                return "DEFAULT ASC";
                break;
        }
    }

}]);
