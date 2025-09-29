lssMvcApp.controllerProvider.register("UnblockNarrativeCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', '$route', '$templateCache', '$uibModal', '$filter', '$location', function ($scope, $controller, $http, $compile, commonLssService, $route, $templateCache, $uibModal, $filter, $location) {
    updateTokens();
    var params = commonLssService.getPopupParameters();
    if (params != undefined) 
        $scope.getLIdetails = params.LIData;

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.EnUnits = 0;
    $scope.ReUnits = $scope.getLIdetails.Units;
    $scope.PhaseCode = localStorageService.get("invPhaseCode");
    $scope.InvId = $scope.getLIdetails.InvoiceId;
    $scope.ORate = $scope.getLIdetails.Rate;
    $scope.LineItemSeq = $scope.getLIdetails.LiSeq;
    $scope.MatId = $scope.getLIdetails.MatterId;
    localStorageService.add("UnblockData", null);
    $scope.btnUnblockSave = true;

    $scope.UnblockData = new kendo.data.DataSource({
        schema: {
            model: {
                id: "id",
                InvoiceId: "InvoiceId",
                rate: "rate",
                finalrate: "finalrate",
                auditedrate: "auditedrate",
                finalunits: "finalunits",
                auditedunits: "auditedunits",
                Units: "Units",
                Narrative: "Narrative",
                CompCode: "CompCode",
                TrackCode: "TrackCode",
                LiSeq: "LiSeq",
                blockSeq: "blockSeq",
                action: "action"
            }
        }
    });

    var data = [
        { Id: 1, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: "" },
        {
            Id: 2, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 3, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 4, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 5, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 6, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 7, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 8, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 9, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 10, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
    ];

    $scope.GetLineItemsComplianceCodes = function (arr1, arr2) {
        $.each(arr2, function (index, item) {
            var result = $.grep(arr1, function (e) { return e.Code == item.Code; });
            if (result.length == 0) {
                arr1.push({
                    Code: item.Code,
                    Description: item.Description,
                    ReductionType: item.ReductionType,
                    Phase: item.Phase,
                    PrimaryInd: item.PrimaryInd,
                    UseMaxRateInd: item.UseMaxRateInd,
                    MaxRate: item.MaxRate,
                    UseMaxUnitsInd: item.UseMaxUnitsInd,
                    MaxUnits: item.MaxUnits,
                    Action: item.Action,
                    Type: item.Type,
                    RateIndicator: item.RateIndicator,
                    AuditedRate: item.AuditedRate,
                    AuditedUnits: item.AuditedUnits,
                    RatePercentage: item.RatePercentage,
                    UnitsPercentage: item.UnitsPercentage,
                    ComplianceAndReTypeCd: item.ComplianceAndReTypeCd,
                    ComplianceCd: item.ComplianceCd,
                    PreCodeInd: item.PreCodeInd,
                    ExistsIndicator: item.ExistsIndicator
                });
            }
        });
        arr1 = arr1.sort(function (a, b) {
            return a.Code - b.Code;
        });
        return arr1;
    };


    $.ajax({
        url: getComplianceCodesForViewAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            invoiceId: $scope.InvId,
            lineItemType: $scope.getLIdetails.TypeCode,
            phase: $scope.PhaseCode
        },
        dataType: "json",
        async: false,
        success: function (result) {
            result = $scope.GetLineItemsComplianceCodes(result, $scope.getLIdetails.ComplianceCodes);
            localStorageService.add("compcodeDatasource", result);
        }
    });

    $.ajax({
        url: getTrackCodeAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            invoiceIds: $scope.InvId
        },
        dataType: "json",
        async: false,
        success: function (result) {
            localStorageService.add("trackcodeDatasource", result);
        }
    });

    var dataSourceUnblock = new kendo.data.DataSource({
        transport: {
            read: function (e) {
                e.success(data);
            },
            update: function (e) {
                e.success();
            },
            create: function (e) {
                var item = e.data;
                item.Id = data.length + 1;
                e.success(item);
            }
        },
        schema: {
            model: {
                id: "Id",
                fields: {
                    Id: { type: "number" },
                    Units: { type: "number" },
                    Narrative1: { type: "string" },
                    ComplianceCode: { type: "string" },
                    TrackCode: { type: "string" }
                }
            }
        }
    });


    var grid = $("#UnblockLIgrid").kendoGrid({
        dataSource: dataSourceUnblock,
        scrollable: false,
        navigatable: true,
        columns: [
    {
        field: "Id", title: "#", width: "50px", attributes: {
            "class": "table-cell",
            style: "padding: .02em .2em !important;"
        }
    },
    {
        field: "Units", title: $scope.Labels.Units,
        template: "<input id=\"Units_#:Id#\" type=\"number\" class=\"k-textbox\" value=\"#:Units#\" style=\" width:100%\" />",
        editor: numberEditor,
        width: "80px",
        attributes: {
            "class": "table-cell",
            style: "padding: .02em .2em !important;"
        }
    },
    {
        field: "Narrative1", title: $scope.Labels.Narrative1,
        template: "<input id=\"Narrative_#:Id#\" type=\"text\" class=\"k-textbox\" value=\"#:Narrative1#\" style=\" width:100%\" />",
        width: "150px",
        attributes: {
            "class": "table-cell",
            style: "padding: .02em .2em !important;"
        }
    },
    {
        field: "ComplianceCode", title: $scope.Labels.ComplianceCode,
        template: "<input id=\"ComplianceCode_#:Id#\" type=\"text\" class=\"k-textbox\" onblur=\"ComplianceCodeValidation(ComplianceCode_#:Id#)\" value=\"#:ComplianceCode#\" style=\" width:75%\" /><img id=\"imgCompCode_#:Id#\" src=\"Content/images/appicons/CompCode.png\" class=\"k-link\" /> ",
        width: "130px",
        attributes: {
            "class": "table-cell",
            style: "padding: .02em .2em !important;"
        }
    },
    {
        field: "TrackCode", title: $scope.Labels.TrackCode,
        template: "<input id=\"TrackCode_#:Id#\" type=\"text\" class=\"k-textbox\" onblur=\"TrackCodeValidation(TrackCode_#:Id#)\" value=\"#:TrackCode#\" style=\" width:75%\" /><img id=\"imgTrackCode_#:Id#\" src=\"Content/images/appicons/TrackCode.png\" class=\"k-link\" />",
        width: "130px",
        attributes: {
            "class": "table-cell",
            style: "padding: .02em .2em !important;"
        }
    },
        ]
    }).data("kendoGrid");


    function numberEditor(container, options) {
        if (options.model.Units != "D" || options.model.dirty == true) {
            $('<input name="' + options.field + '"/>')
                    .appendTo(container)
                    .kendoNumericTextBox({
                        format: "n0",
                        decimals: 2,
                        min: 0,
                        step: 1
                    });
        }
        else {
            grid.closeCell();
        }
    };

    var taskgrid = $("#UnblockLIgrid").data("kendoGrid");
    taskgrid.table.on("change", ".k-textbox", insertTask);
    taskgrid.table.on("click", ".k-link", popupValues);

    function popupValues(e) {
        var btnImageName;
        btnImageId = e.target.id;
        if (btnImageId.indexOf("_") !== -1) {
            btnImageName = btnImageId.split("_")[0];
            btnImageId = btnImageId.split("_")[1];
        }
        btnImageId = parseInt(btnImageId);
        if (btnImageName === "imgCompCode") {
            SelectedValues = $("#ComplianceCode_" + btnImageId)[0].value;
            var AppliedCompCodeAry = [];
            var SelectedCompCode = SelectedValues.split(',');
            if (SelectedCompCode != null && SelectedCompCode.length != 0) {
                $.each(SelectedCompCode, function (index, item) {
                    AppliedCompCodeAry.push(item);
                });
            }
            localStorageService.add("AppliedCompCodeAry", AppliedCompCodeAry);
            $scope.showComplianceCode(btnImageId);
        }
        else if (btnImageName === "imgTrackCode") {
            SelectedValues = $("#TrackCode_" + btnImageId)[0].value;
            var AppliedTrkCodeAry = [];
            var SelectedTrackcodes = SelectedValues.split(',');
            if (SelectedTrackcodes != null && SelectedTrackcodes.length != 0) {
                $.each(SelectedTrackcodes, function (index, item) {
                    AppliedTrkCodeAry.push(item);
                });
            }
            localStorageService.add("AppliedTrkCodeAry", AppliedTrkCodeAry);
            $scope.showTrackCode(btnImageId);
        }
    }

    $scope.formatNumber = function (i) {
        return Math.round(i * 100) / 100;
    }

    function insertTask(e, objId) {
        var taskGridUnits;
        var taskGridId;
        var taskGridCol;
        if (e != null || e === undefined) {
            taskGridId = e.target.id;
            taskGridCol = e.target.id;
        }
        else {
            taskGridId = objId.id;
            taskGridCol = objId.id;
        }

        if (taskGridId.indexOf("_") !== -1) {
            taskGridId = taskGridId.split("_")[1];
        }
        taskGridId = parseInt(taskGridId);

        taskGridUnits = $("#Units_" + taskGridId)[0].value;
        taskGridNarrative = $("#Narrative_" + taskGridId)[0].value;
        if (taskGridNarrative !== "") {
            taskGridNarrative = taskGridNarrative.split('"').join('');
        }
        taskGridCompCode = $("#ComplianceCode_" + taskGridId)[0].value;
        taskGridTrackCode = $("#TrackCode_" + taskGridId)[0].value;
        $scope.NewUnblockedAuditedUnit = taskGridUnits;
        $scope.NewUnblockedAuditedRate = $scope.ORate;
        if (taskGridCompCode != "")
            CalculateAuditedRateUnitsForComplianceCodes(taskGridCompCode, taskGridUnits);

        PushTaskDataforFee(taskGridId, taskGridUnits, taskGridNarrative, taskGridCompCode, taskGridTrackCode);
        if (taskGridCol.indexOf("Units_") !== -1) {
            taskGridUnits = $("#" + taskGridCol)[0].value;
            if (taskGridUnits == "") taskGridUnits = "0";
            if (taskGridUnits != "") {
                var EnteredUnitVal = 0;
                if ($scope.UnblockData._data.length > 0) {
                    $.each($scope.UnblockData._data, function (index, item) {
                        EnteredUnitVal = $scope.formatNumber(parseFloat(EnteredUnitVal) + (item.Units == "" ? 0 :parseFloat(item.Units)));
                    });
                }
                else
                    EnteredUnitVal = 0;

                $scope.EnUnits = $scope.formatNumber(parseFloat(EnteredUnitVal));
                $scope.ReUnits = $scope.formatNumber(parseFloat($scope.getLIdetails.Units) - parseFloat(EnteredUnitVal));

                if ($scope.ReUnits == 0) {
                    $scope.btnUnblockSave = false;
                    $scope.showError = false;
                    $scope.UnblockErrorMsg = "";
                }
                else if ($scope.ReUnits <= 0) {
                    $scope.btnUnblockSave = true;
                    $scope.showError = true;
                    $scope.UnblockErrorMsg = $scope.Labels.UnblockUnitMsg;
                }
                else {
                    $scope.btnUnblockSave = true;
                    $scope.showError = false;
                    $scope.UnblockErrorMsg = "";
                }
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }

    }

    var unblockTaskObj;
    function PushTaskDataforFee(taskGridId, taskGridUnits, taskGridNarrative, taskGridCompCode, taskGridTrackCode) {
        unblockTaskObj = JSON.parse('{"id":' + taskGridId + ',"InvoiceId":"' + $scope.InvId + '","rate":"' + $scope.ORate + '", "finalrate":"' + $scope.NewUnblockedAuditedRate + '", "auditedrate":"' + $scope.NewUnblockedAuditedRate + '", "finalunits":"' + $scope.NewUnblockedAuditedUnit + '", "auditedunits":"' + $scope.NewUnblockedAuditedUnit + '", "Units":"' + taskGridUnits + '", "Narrative":"' + taskGridNarrative + '", "CompCode":"' + taskGridCompCode + '", "TrackCode":"' + taskGridTrackCode + '","LiSeq":"' + $scope.LineItemSeq + '","blockSeq":"' + taskGridId + '","action":"I"}');
        //$scope.UnblockData.fetch(function () {
            $scope.UnblockData.pushUpdate(unblockTaskObj);
        //})
    }

    function CalculateAuditedRateUnitsForComplianceCodes(SelectedCompCodes, taskGridUnits) {
        var SelectedlstCompCode = [];
        SelectedlstCompCode = SelectedCompCodes.split(',');
        $.ajax({
            url: getComplianceCodesAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                invoiceId: $scope.InvId,
                CurrentPhaseCode: $scope.PhaseCode

            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.CCDatasource = result;

                if (SelectedlstCompCode != "" && SelectedlstCompCode != undefined && SelectedlstCompCode.length > 0) {
                    var CCData = $.grep($scope.CCDatasource, function (obj) {
                        return SelectedlstCompCode[0] == obj.ComplianceCd
                    });
                }

                if (SelectedlstCompCode.length == 0) {
                    $scope.NewUnblockedAuditedRate = $scope.ORate;
                    $scope.NewUnblockedAuditedUnit = taskGridUnits;
                }
                else {
                    if (CCData !== undefined && CCData.length > 0) {
                        $scope.NewUnblockedAuditedRate = CCData[0].MaxRate == "N/A" ? $scope.ORate : (CCData[0].MaxRate < $scope.ORate ? CCData[0].MaxRate : $scope.ORate);
                        $scope.NewUnblockedAuditedUnit = CCData[0].MaxUnits == "N/A" ? taskGridUnits : CCData[0].MaxUnits;
                    }
                }

            }, error: function (result) {
            }
        });
    }

    $scope.UnblockSaveChanges = function () {
        var elements = $('.notValidated');
        var UnblockData;
        if (elements.length == 0) {

            if ($scope.UnblockData._data.length > 0) {
                $.each($scope.UnblockData._data, function (index, item) {
                    if (item.Units == "") $scope.UnblockData._data.splice(index, 1);
                });
            }

            UnblockData = $scope.UnblockData;
            localStorageService.add("UnblockData", JSON.stringify(UnblockData));
            localStorageService.add("UnblockDataSave", "Save");
            window.parent.$("#dialogUnblockNarrative").data("kendoWindow").close();
        }
        else
            localStorageService.add("UnblockData", null);
    }

    $scope.UnblockCancel = function () {
        localStorageService.add("UnblockData", null);
        window.parent.$("#dialogUnblockNarrative").data("kendoWindow").close();
    }

    function ComplianceCodeValidation(element) {
        if (element.value.length > 0) {
            var complianceCodes = element.value.split(',');
            var compcodeDatasource = localStorageService.get("compcodeDatasource");
            if (complianceCodes.length > 0 && compcodeDatasource.length > 0) {
                if (!CheckArray(complianceCodes, compcodeDatasource, 'Code')) {
                    $(element).addClass('notValidated');
                }
                else {
                    $(element).removeClass('notValidated');
                }
            }
            else {
                $(element).removeClass('notValidated');
            }
        }
        else {
            $(element).removeClass('notValidated');
        }
    }

    function TrackCodeValidation(element) {
        if (element.value.length > 0) {
            var trackCodes = element.value.split(',');
            var trackcodeDatasource = localStorageService.get("trackcodeDatasource");
            if (trackCodes.length > 0 && trackcodeDatasource.length > 0) {
                if (!TrackCdCheckArray(trackCodes, trackcodeDatasource, 'TrackCd')) {
                    $(element).addClass('notValidated');
                }
                else {
                    $(element).removeClass('notValidated');
                }
            }
            else {
                $(element).removeClass('notValidated');
            }
        }
        else {
            $(element).removeClass('notValidated');
        }
    }

    $scope.showComplianceCode = function (btnImageId) {
        $scope.objSq = btnImageId;
        var params = { 'InvId': $scope.InvId };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/ComplianceCode.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogCompCode"), $scope.dialogCompCode, $scope.Labels.CompCodePopupTitle, _url, $(window).width() - 300 + "px", $(window).height() - 200 + "px", null, $scope.onCompCodeClose);
    }

    $scope.onCompCodeClose = function () {
        var compCDs = "";
        var AppliedCompCodeAry = [];
        var LineItemCompCodeAry = [];
        var SelectedCompCode = localStorageService.get("SelectedCompCodes");
        if (SelectedCompCode != null && SelectedCompCode.length != 0) {
            $.each(SelectedCompCode, function (index, item) {
                LineItemCompCodeAry.push({ code: item.ComplianceCd });
                AppliedCompCodeAry.push(item.ComplianceCd);
            });
            compCDs = AppliedCompCodeAry.toString();
        }
        var ObjCtl = $("#ComplianceCode_" + $scope.objSq)[0];
        $("#ComplianceCode_" + $scope.objSq)[0].value = compCDs;
        $("#ComplianceCode_" + $scope.objSq)[0].focus();
        insertTask(null, ObjCtl);
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.showTrackCode = function (btnImageId) {
        $scope.objSq = btnImageId;
        var params = { 'LineItems': 'UnblockLineItems', 'InvId': $scope.InvId, 'MatId': $scope.MatId };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/TrackCode.html?POPUP=true";
        commonLssService.showInModalWindow($("#unblockNewTrackCode"), $scope.dialogTrackCode, $scope.Labels.TrackCodesPopupTitle, _url, $(window).width() - 300 + "px", $(window).height() - 200 + "px", null, $scope.onTrackCodeClose);
    }

    $scope.onTrackCodeClose = function () {
        var trackCDs = "";
        var AppliedTrkCodeAry = [];
        var LineItemTrkCodeAry = [];
        var SelectedTrackcodes = localStorageService.get("SelectedTrkCodes");
        if (SelectedTrackcodes != null && SelectedTrackcodes.length != 0) {
            $.each(SelectedTrackcodes, function (index, item) {
                LineItemTrkCodeAry.push({ code: item.TrackCd });
                AppliedTrkCodeAry.push(item.TrackCd);
            });
            if (AppliedTrkCodeAry.length > 0 && typeof AppliedTrkCodeAry !== 'undefined') {
                trackCDs = AppliedTrkCodeAry.toString();
            }
        }
        var ObjCtl = $("#TrackCode_" + $scope.objSq)[0];
        if (trackCDs != '') {
            $("#TrackCode_" + $scope.objSq)[0].value = trackCDs;
        }
        $("#TrackCode_" + $scope.objSq)[0].focus();
        insertTask(null, ObjCtl);
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    function CheckArray(selected, all, field) {
        var returnValue = true;
        $.each(selected, function (index, item) {
            var allitem = $.grep(all, function (itemval) {
                return itemval.Code == item;
            });
            if (allitem.length <= 0) {
                returnValue = false;
            }
        });
        return returnValue;
    }
    function TrackCdCheckArray(selected, all, field) {
        var returnValue = true;
        $.each(selected, function (index, item) {
            var allitem = $.grep(all, function (itemval) {
                return itemval.TrackCd == item;
            });
            if (allitem.length <= 0) {
                returnValue = false;
            }
        });
        return returnValue;
    }


}]);