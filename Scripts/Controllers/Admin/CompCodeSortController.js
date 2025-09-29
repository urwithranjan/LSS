lssMvcApp.controllerProvider.register("CompCodeSortCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();
    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.
    commonLssService.setTitle("Compliance Details");
    //$scope.PhaseCode = localStorageService.get("invPhaseCode");

    $scope.isSorting = false;

    //$scope.Labels = GetScreenLocalizationLabels("ComplianceDetails");
    //$scope.LabelsCommon = GetScreenLocalizationLabels("CommonScreenResources");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.CCSortGridOptions = {
        selectable: false, sortable: false, navigatable: false,
        scrollable: { virtual: true }, groupable: false,
        resizable: false, pageable: false,
        reorderable: false, filterable: false
    };

    // Invoice sort List Grid
    $scope.CCSortGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetCCFilterSortValuesAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        employeeId: localStorageService.get("userProfileData").EmployeeId,
                        phaseCd: "CPL"
                    },
                    cache: false,
                    success: function (result) {
                        options.success(result.Sortings);
                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            }
        },
        schema: {
            model: {
                id: "CompCodeKey",
                fields: {
                    CompCodeKey: { type: "string", editable: false },
                    SortOrder: { type: "string", editable: false },
                    Sequence: { type: "string", editable: false },
                    CompCodeText: { type: "string", editable: false }
                }
            }
        }
    });

    $scope.CCSortGridOptions.columns = [
        {
            field: "SortOrder", title: "Select", width: '85px',
            template: '<input type="checkbox" width="20px" class="checkbox" name="#=CompCodeKey#" #= Sequence > 0 && (SortOrder.toLowerCase() == "asc" ||SortOrder.toLowerCase() == "desc" ) ? "checked=checked" : ""# /> '
        },
        { field: "CompCodeText", title: $scope.Labels.InvoiceField },
        {
            field: "SortOrder", title: $scope.Labels.SortOrder,
            template: '<label><input type="radio" class="radioButton" name="#=CompCodeKey#" value="asc" #= Sequence > 0 && SortOrder.toLowerCase() == "asc"  ? "checked=checked" : ""# /> ' + $scope.Labels.Asc + '</label> ' +
                    '<label><input type="radio" class="radioButton" name="#=CompCodeKey#" value="desc" #= Sequence > 0 && SortOrder.toLowerCase() == "desc" ? "checked=checked" : ""# /> ' + $scope.Labels.Desc + '</label> ' +
                    '<label hidden><input type="radio" hidden class="radioButton" name="#=CompCodeKey#" value="" #= Sequence == -1 ? "checked=checked" : ""# /> ' + $scope.Labels.Excluded + '</label>'
        }
    ];


    $scope.CCSortGridOptions.dataBound = function (e) {
        if (!$scope.isSorting) {
            $scope.isSorting = true;
            $scope.SortGridToSequence();
            $scope.CheckRowsForClass();
        }
    };

    $('#CCSortGrid').on('click', '.radioButton', function () {
        $scope.CCSortGrid = $('#CCSortGrid').data("kendoGrid");
        var dataItem = $scope.CCSortGrid.dataItem($(this).closest('tr'));
        if (this.value == '') {
            dataItem.Sequence = -1;
            dataItem.SortOrder = null;
        }
        else {
            dataItem.Sequence = 99;
            dataItem.SortOrder = this.value;
        }
    });

    $('#CCSortGrid').on('click', '.checkbox', function () {
        $scope.CCSortGrid = $('#CCSortGrid').data("kendoGrid");
        var dataItem = $scope.CCSortGrid.dataItem($(this).closest('tr'));
        if (this.checked == '') {
            dataItem.Sequence = -1;
            dataItem.SortOrder = null;
            $scope.MoveRowAtBottom(dataItem.uid);
        }
        else {
            dataItem.Sequence = 99;
            if (dataItem.SortOrder == null)
                dataItem.SortOrder = "Asc";
            $scope.MoveRowAtTop(dataItem.uid);
        }
        $scope.CheckRowsForClass();
    });

    $scope.CheckRowsForClass = function () {
        var selectedRadios = $("#CCSortGrid").find("tbody > tr input[type=radio]")
           .map(function () {
               return {
                   checked: $(this).is(":checked"),
                   value: $(this).attr("value"),
                   row: $(this).closest('tr')
               }
           });
        $.each(selectedRadios, function (key, value) {
            if (value.checked) {
                if (value.value === "asc" || value.value === "desc") {
                    $(value.row).addClass('k-state-selected moveOrder');
                }
                else {
                    $(value.row).removeClass('k-state-selected moveOrder');
                }
            }
        });
        $scope.selectedcheckboxcount = $("#CCSortGrid").find("tbody > tr input[type=checkbox]:checked").length;

    };

    $scope.Apply = function () {
        var xml = $scope.GenerateXml();
        if (JSON.parse(localStorageService.get("CompCodeSortList")) == "") {
           showLssNotification('', 'Atleast one field must be selected for the sort criteria', 'Error');
           return;
       }

        localStorageService.add("CompCodeSortXml", xml);
        $scope.Cancel();
    };

    $scope.GenerateXml = function () {
        $scope.CCSortGrid = $('#CCSortGrid').data("kendoGrid");
        var data = $scope.CCSortGrid._data;
        var sequence = 0;
        var xmlString = '<sort-order>';
        var jsonString = '';
        var textAreaString = '';
        for (var i = 0; i < data.length; i++) {
            if (data[i].Sequence > 0) {
                sequence++;
                data[i].SortOrder = data[i].SortOrder.toUpperCase();
                if (jsonString == '')
                    jsonString = $scope.GetGridColumnName(data[i].CompCodeKey) + '~' + data[i].SortOrder;
                else
                    jsonString += ',' + $scope.GetGridColumnName(data[i].CompCodeKey) + '~' + data[i].SortOrder;

                textAreaString += data[i].CompCodeText + ": " + data[i].SortOrder + ","; //"[Invoice ID:asc,Matter ID:dsc]";
                xmlString += '<field seq="' + sequence + '" order="' + data[i].SortOrder + '" id="' + data[i].CompCodeKey + '">' + data[i].CompCodeText + '</field>';
            }
        }

        localStorageService.add("CompCodeSortList", JSON.stringify(jsonString));
        localStorageService.add("CompCodeSortListForTextArea", textAreaString);

        return xmlString + '</sort-order>';
        //return jsonString;
    };

    $scope.Cancel = function () {
        var dialogWindow = window.parent.$('#dialogCCSort').data("kendoWindow")
        if (dialogWindow) {
            dialogWindow.close();
        }
    };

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

    $scope.SortGridToSequence = function () {
        $scope.CCSortGrid = $('#CCSortGrid').data("kendoGrid");
        var data = $scope.CCSortGridOptions.dataSource.data();
        var arrayToSort = new Array();
        var j = 0;
        for (var i = 0; i < data.length; i++) {
            if (data[i].SortOrder !== null) {
                arrayToSort[j] = { uid: data[i].uid, sequence: data[i].Sequence };
                j++;
            }
        }
        arrayToSort.sort($scope.sortBy('sequence', false, parseInt));
        for (i = 0; i < arrayToSort.length; i++) {
            var sequence = parseInt(arrayToSort[i].sequence) - 1;
            if ($scope.CCSortGrid.dataSource.total() - 1 >= sequence && sequence >= 0) {
                $scope.MoveRowPositions(sequence, arrayToSort[i].uid);
            }
        }


        $scope.CCSortGrid.table.kendoSortable({
            filter: ">tbody >tr",
            hint: function (element) { //customize the hint
                var table = $('<table style="width: 100%;" class="k-grid k-widget"></table>'), hint;
                table.append(element.clone()); //append the dragged element
                table.css("opacity", 0.7);
                return table; //return the hint element
            },
            cursor: "move",
            placeholder: function (element) {
                return $('<tr colspan="4" class="placeholder"></tr>');
            },
            start: function (e) {
                if (!e.sender.draggedElement.hasClass("moveOrder")) e.preventDefault();
            },
            change: function (e) {
                var skip = $scope.CCSortGrid.dataSource.skip();
                if (typeof skip === 'undefined') {
                    skip = 0;
                }
                $scope.MoveRowPositions(newIndex = e.newIndex + skip, e.item.data("uid"));
                $scope.CheckRowsForClass();
            }
        });

    };

    $scope.MoveRowAtTop = function (uid) {
        $scope.MoveRowPositions($scope.selectedcheckboxcount, uid);
    };

    $scope.MoveRowAtBottom = function (uid) {
        var newIndex = $scope.CCSortGrid.dataSource.total() - 1;
        $scope.MoveRowPositions(newIndex, uid);
    };

    $scope.MoveRowPositions = function (newIdx, ui) {
        var dataItem = $scope.CCSortGrid.dataSource.getByUid(ui);
        $scope.CCSortGrid.dataSource.remove(dataItem);
        $scope.CCSortGrid.dataSource.insert(newIdx, dataItem);
    };

    $scope.sortBy = function (field, reverse, primer) {
        var key = primer ?
            function (x) { return primer(x[field]) } :
            function (x) { return x[field] };

        reverse = !reverse ? 1 : -1;

        return function (a, b) {
            return a = key(a), b = key(b), reverse * ((a > b) - (b > a));
        }
    };

}]);